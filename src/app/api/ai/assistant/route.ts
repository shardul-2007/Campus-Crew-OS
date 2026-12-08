import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { campusRepo } from '@/lib/db/campus-repo';
import { db } from '@/lib/db/store';
import { normalizeRole } from '@/lib/permissions/rbac';
import {
  prioritizeStudentTasks,
  rankOpportunitiesForStudent,
  synthesizeAchievementSummary,
} from '@/lib/intelligence/engine';

/**
 * Server-side AI Campus Assistant Endpoint.
 * - Enforces authentication & role-scoped data access (never exposes private records of other users)
 * - Enforces per-user rate limiting (15 requests/minute)
 * - Uses optional configurable LLM provider (AI_PROVIDER=gemini|openai + AI_API_KEY)
 * - Falls back cleanly to deterministic campus-context recommendations when no external LLM key is configured
 */
export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const rl = checkRateLimit(`ai:${user.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded. Please wait before sending more AI requests.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const prompt = String(body?.prompt || '').trim();
    if (!prompt || prompt.length > 1000) {
      return NextResponse.json({ success: false, error: 'Prompt must be between 1 and 1000 characters.' }, { status: 400 });
    }

    // Build strictly user-authorized context (never leak other students' private records!)
    const role = normalizeRole(user.role);
    const studentProfile = campusRepo.getStudentProfile(user.id);
    const myActivities = campusRepo.getActivities({ userId: user.id });
    const mySubjects = campusRepo.getSubjects(user.id);
    const myAssignments = campusRepo.getAssignments(user.id);
    const myProjects = campusRepo.getProjects({ ownerId: user.id });
    const myApplications = campusRepo.getUserApplications(user.id);
    const allOpportunities = campusRepo.getOpportunities();
    const myCertificates = db
      .getEventCertificates()
      .filter((c) => c.status !== 'revoked' && (c.user_id === user.id || c.recipient_email === user.email));
    const myMemberships = campusRepo.getClubMemberships(undefined, user.id);
    const clubs = campusRepo.getClubs({ institutionId: user.institution_id || user.college_id });
    const openEvents = db.getEvents().filter((e) => ['approved', 'scheduled', 'live'].includes(e.status)).slice(0, 5);

    const oppScores = rankOpportunitiesForStudent(allOpportunities, studentProfile, myActivities, myApplications);
    const topMatches = [...allOpportunities]
      .sort((a, b) => (oppScores[b.id]?.matchScore || 0) - (oppScores[a.id]?.matchScore || 0))
      .slice(0, 4)
      .map((o) => ({
        title: o.title,
        organization: o.organization,
        matchScore: oppScores[o.id]?.matchScore || 0,
        eligibility: oppScores[o.id]?.eligibilityStatus || 'eligible',
        reason: oppScores[o.id]?.reasons[0] || '',
      }));

    const prioritizedTasks = prioritizeStudentTasks({
      subjects: mySubjects,
      assignments: myAssignments,
      opportunities: allOpportunities,
      applications: myApplications,
      projects: myProjects,
    });

    const summary = synthesizeAchievementSummary({
      profile: user,
      studentProfile,
      activities: myActivities,
      certificates: myCertificates,
      projects: myProjects,
      memberships: myMemberships,
      clubs,
    });

    const authorizedContext = {
      userRole: role,
      institution: user.institution_name || user.college_name,
      skills: summary.topSkills,
      interests: studentProfile?.interests || [],
      activitiesCount: myActivities.length,
      verifiedActivitiesCount: summary.verifiedActivitiesCount,
      readinessScore: summary.readinessScore,
      achievementHighlights: summary.highlights,
      prioritizedTasks: prioritizedTasks.slice(0, 4).map((t) => `${t.priority.toUpperCase()}: ${t.title} — ${t.subtitle}`),
      pendingAssignments: myAssignments.filter((a) => a.status !== 'graded' && a.status !== 'submitted').map((a) => `${a.subject_code}: ${a.title} (due ${a.due_date})`),
      upcomingEvents: openEvents.map((e) => `${e.title} (${e.start_date.split('T')[0]})`),
      matchingOpportunities: topMatches.map((m) => `${m.title} @ ${m.organization} — ${m.matchScore}% match (${m.eligibility})`),
      campusClubs: clubs.slice(0, 5).map((c) => `${c.name} (${c.category})`),
      subjectsCount: mySubjects.length,
    };

    const provider = (process.env.AI_PROVIDER || 'disabled').toLowerCase();
    const apiKey = process.env.AI_API_KEY;

    if (provider === 'gemini' && apiKey) {
      try {
        const model = process.env.AI_MODEL || 'gemini-2.5-flash';
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are Campus Crew OS Assistant, a helpful campus advisor. Use ONLY the authorized user context below. Never invent grades, deadlines, or official partnerships.\n\nAuthorized Context:\n${JSON.stringify(authorizedContext)}\n\nUser Question: ${prompt}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (resp.ok) {
          const json = await resp.json();
          const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            return NextResponse.json({ success: true, data: { reply, mode: 'llm:gemini', contextSummary: authorizedContext } });
          }
        }
      } catch (e) {
        console.warn('[AI Assistant] Gemini fallback triggered:', e);
      }
    } else if (provider === 'openai' && apiKey) {
      try {
        const model = process.env.AI_MODEL || 'gpt-4o-mini';
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: 'system',
                content:
                  'You are Campus Crew OS Assistant. Ground your guidance strictly in the authorized campus context provided. Never invent opportunities, grades, or partnerships.',
              },
              {
                role: 'user',
                content: `Authorized Context:\n${JSON.stringify(authorizedContext)}\n\nQuestion: ${prompt}`,
              },
            ],
            max_tokens: 500,
          }),
        });
        if (resp.ok) {
          const json = await resp.json();
          const reply = json?.choices?.[0]?.message?.content;
          if (reply) {
            return NextResponse.json({ success: true, data: { reply, mode: 'llm:openai', contextSummary: authorizedContext } });
          }
        }
      } catch (e) {
        console.warn('[AI Assistant] OpenAI fallback triggered:', e);
      }
    }

    // Deterministic Campus-Context Assistant (always available even with zero external API keys)
    const lower = prompt.toLowerCase();
    const lines: string[] = [];

    if (lower.includes('resume') || lower.includes('achievement') || lower.includes('profile') || lower.includes('summarize')) {
      lines.push(`**Profile & Achievement Summary for ${user.full_name} (Readiness: ${summary.readinessScore}/100):**`);
      summary.highlights.forEach((h) => lines.push(`- ${h}`));
      if (summary.topSkills.length > 0) {
        lines.push(`- Core Skills: ${summary.topSkills.join(', ')}.`);
      }
      lines.push(`- Public Portfolio: \`/portfolio/${user.handle || user.crew_code}\`.`);
    } else if (lower.includes('opportunit') || lower.includes('intern') || lower.includes('job') || lower.includes('career') || lower.includes('eligib')) {
      lines.push(`**Top Ranked Opportunities by Skills & Eligibility:**`);
      topMatches.forEach((m) => lines.push(`- **${m.title}** @ ${m.organization} — **${m.matchScore}% match** (${m.eligibility})${m.reason ? ` · ${m.reason}` : ''}`));
      lines.push(`Open **Opportunities** to filter by work mode or track your applications.`);
    } else if (lower.includes('academic') || lower.includes('assignment') || lower.includes('roadmap') || lower.includes('study') || lower.includes('priority') || lower.includes('deadline')) {
      lines.push(`**Prioritized Action Plan (${prioritizedTasks.length} tracked items):**`);
      if (prioritizedTasks.length > 0) {
        prioritizedTasks.slice(0, 5).forEach((t) => lines.push(`- [${t.priority.toUpperCase()}] ${t.title} — ${t.subtitle}`));
      } else {
        lines.push(`- All assignments, deadlines, and attendance targets are currently on track.`);
      }
    } else {
      lines.push(`**Campus Crew OS Guidance (${role.replace('_', ' ').toUpperCase()}):**`);
      if (prioritizedTasks.length > 0) {
        lines.push(`- **Top Priority:** ${prioritizedTasks[0].title} (${prioritizedTasks[0].subtitle})`);
      }
      if (topMatches.length > 0) {
        lines.push(`- **Best Opportunity Match:** ${topMatches[0].title} (${topMatches[0].matchScore}% match)`);
      }
      lines.push(`- **Upcoming Events:** ${authorizedContext.upcomingEvents.slice(0, 3).join(' • ') || 'Check Events tab'}`);
      lines.push(`- **Verified Activities:** ${summary.verifiedActivitiesCount} verified (${summary.readinessScore}/100 readiness score)`);
    }

    return NextResponse.json({
      success: true,
      data: {
        reply: lines.join('\n'),
        mode: 'deterministic-campus-context',
        note: 'Running in built-in campus context mode (set AI_PROVIDER & AI_API_KEY to enable external LLM synthesis).',
        contextSummary: authorizedContext,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
