import {
  AcademicAssignment,
  AcademicSubject,
  CampusClub,
  CampusProject,
  ClubMembership,
  Opportunity,
  OpportunityApplication,
  StudentAcademicProfile,
  StudentActivity,
} from '@/types/campus';
import { Certificate, EventRecord, Profile } from '@/types/database';

const STOP_WORDS = new Set(['on', 'in', 'at', 'of', 'for', 'the', 'and', 'to', 'with', 'by', 'from', 'as', 'an', 'is']);

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function jaccardSimilarity(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  setA.forEach((tok) => {
    if (setB.has(tok)) intersection += 1;
  });
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : intersection / union;
}

function diffDays(targetIso: string, now: Date): number {
  const ts = new Date(targetIso).getTime();
  if (Number.isNaN(ts)) return 30;
  return Math.ceil((ts - now.getTime()) / (1000 * 60 * 60 * 24));
}

export interface OpportunityRecommendation {
  opportunityId: string;
  matchScore: number;
  eligibilityStatus: 'eligible' | 'partial' | 'ineligible';
  matchedSkills: string[];
  missingSkills: string[];
  daysLeft: number;
  reasons: string[];
}

/**
 * Deterministic multi-factor opportunity scoring and eligibility verification.
 * Weights: Skills overlap (45%), Interest/Category fit (20%), Eligibility rules (20%), Deadline urgency (15%).
 */
export function rankOpportunitiesForStudent(
  opportunities: Opportunity[],
  studentProfile: StudentAcademicProfile | undefined,
  activities: StudentActivity[],
  applications: OpportunityApplication[] = [],
  now = new Date()
): Record<string, OpportunityRecommendation> {
  const verifiedSkills = activities
    .filter((a) => a.verification_status === 'approved')
    .flatMap((a) => a.skills_gained);

  const studentSkillTokens = new Set(
    [...(studentProfile?.skills || []), ...verifiedSkills].map((s) => s.toLowerCase().trim()).filter(Boolean)
  );
  const studentInterests = new Set(
    (studentProfile?.interests || []).map((i) => i.toLowerCase().trim()).filter(Boolean)
  );
  const studentCategories = new Set(
    activities.map((a) => a.category.toLowerCase().trim())
  );
  const appliedIds = new Set(applications.map((a) => a.opportunity_id));

  const results: Record<string, OpportunityRecommendation> = {};

  for (const opp of opportunities) {
    const reqSkills = opp.required_skills || [];
    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    for (const req of reqSkills) {
      const reqLower = req.toLowerCase().trim();
      const matched = Array.from(studentSkillTokens).some(
        (sk) => sk === reqLower || sk.includes(reqLower) || reqLower.includes(sk)
      );
      if (matched) matchedSkills.push(req);
      else missingSkills.push(req);
    }

    const skillScore =
      reqSkills.length > 0
        ? (matchedSkills.length / reqSkills.length) * 45
        : studentSkillTokens.size > 0
        ? 25
        : 15;

    // Interest & past category signal
    const oppKeywords = normalizeTokens(`${opp.title} ${opp.category} ${opp.description}`);
    let interestMatches = 0;
    studentInterests.forEach((interest) => {
      if (oppKeywords.some((k) => k.includes(interest) || interest.includes(k))) {
        interestMatches += 1;
      }
    });
    const categoryBonus = studentCategories.has(opp.category.toLowerCase()) ? 10 : 0;
    const interestScore = Math.min(20, interestMatches * 7 + categoryBonus);

    // Eligibility parser (checks CGPA minimums & graduation year hints)
    const reasons: string[] = [];
    let eligibilityStatus: OpportunityRecommendation['eligibilityStatus'] = 'eligible';
    let eligibilityScore = 20;

    const cgpaMatch = opp.eligibility.match(/(?:cgpa|gpa)\s*(?:>=|above|min(?:imum)?|:)?\s*(\d+(?:\.\d+)?)/i)
      || opp.eligibility.match(/(\d+(?:\.\d+)?)\+\s*cgpa/i);

    if (cgpaMatch) {
      const minCgpa = Number(cgpaMatch[1]);
      if (studentProfile?.cgpa !== undefined) {
        if (studentProfile.cgpa >= minCgpa) {
          reasons.push(`Meets CGPA threshold (${studentProfile.cgpa} >= ${minCgpa})`);
        } else {
          eligibilityStatus = 'ineligible';
          eligibilityScore = 0;
          reasons.push(`Below required CGPA (${studentProfile.cgpa} < ${minCgpa})`);
        }
      } else {
        eligibilityStatus = 'partial';
        eligibilityScore = 10;
        reasons.push(`Requires ${minCgpa}+ CGPA (add CGPA to profile to verify)`);
      }
    }

    const gradMatch = opp.eligibility.match(/\b(202[4-9]|203[0-5])\b/g);
    if (gradMatch && studentProfile?.graduation_year) {
      const allowedYears = gradMatch.map(Number);
      if (!allowedYears.includes(studentProfile.graduation_year)) {
        eligibilityStatus = eligibilityStatus === 'ineligible' ? 'ineligible' : 'partial';
        eligibilityScore = Math.min(eligibilityScore, 8);
        reasons.push(`Targets graduation batch ${allowedYears.join('/')} (yours: ${studentProfile.graduation_year})`);
      }
    }

    if (matchedSkills.length > 0) {
      reasons.unshift(`Matches ${matchedSkills.length}/${reqSkills.length} skills (${matchedSkills.slice(0, 3).join(', ')})`);
    } else if (reqSkills.length > 0) {
      reasons.push(`Builds ${reqSkills.slice(0, 2).join(', ')} skill requirements`);
    }

    const daysLeft = diffDays(opp.deadline, now);
    let urgencyScore = 8;
    if (daysLeft < 0) {
      urgencyScore = 0;
      eligibilityStatus = 'ineligible';
      reasons.push('Application deadline has passed');
    } else if (daysLeft <= 7) {
      urgencyScore = 15;
      reasons.push(`Closing soon (${daysLeft}d remaining)`);
    } else if (daysLeft <= 21) {
      urgencyScore = 12;
    }

    if (appliedIds.has(opp.id)) {
      reasons.push('Already tracked in your applications');
    }

    const rawScore = skillScore + interestScore + eligibilityScore + urgencyScore;
    const matchScore = Math.max(0, Math.min(100, Math.round(daysLeft < 0 ? rawScore * 0.4 : rawScore)));

    results[opp.id] = {
      opportunityId: opp.id,
      matchScore,
      eligibilityStatus,
      matchedSkills,
      missingSkills,
      daysLeft,
      reasons: reasons.slice(0, 3),
    };
  }

  return results;
}

export interface DuplicateActivityCheck {
  isDuplicate: boolean;
  similarity: number;
  matchedActivity?: StudentActivity;
  reason?: string;
}

/**
 * Deterministic duplicate activity detector using token Jaccard similarity,
 * category/organizer matching, and temporal proximity (14-day window).
 */
export function detectDuplicateActivity(
  existingActivities: StudentActivity[],
  candidate: { title: string; category: string; organizer: string; start_date: string }
): DuplicateActivityCheck {
  const candTitleNorm = candidate.title.toLowerCase().trim();
  const candTokens = normalizeTokens(candidate.title);
  const candOrgTokens = normalizeTokens(candidate.organizer);
  const candDateMs = new Date(candidate.start_date).getTime();

  let bestMatch: { activity: StudentActivity; similarity: number; reason: string } | null = null;

  for (const act of existingActivities) {
    const actTitleNorm = act.title.toLowerCase().trim();
    if (actTitleNorm === candTitleNorm && act.start_date.slice(0, 10) === candidate.start_date.slice(0, 10)) {
      return {
        isDuplicate: true,
        similarity: 1,
        matchedActivity: act,
        reason: `Exact duplicate of "${act.title}" logged for ${act.start_date.slice(0, 10)}.`,
      };
    }

    const titleSim = jaccardSimilarity(candTokens, normalizeTokens(act.title));
    const orgSim = jaccardSimilarity(candOrgTokens, normalizeTokens(act.organizer));
    const actDateMs = new Date(act.start_date).getTime();
    const daysApart =
      Number.isNaN(candDateMs) || Number.isNaN(actDateMs)
        ? 0
        : Math.abs(candDateMs - actDateMs) / (1000 * 60 * 60 * 24);

    const sameCategory = act.category === candidate.category;

    // Duplicate if high title similarity within 14 days + same category or similar organizer
    if (titleSim >= 0.72 && daysApart <= 14 && (sameCategory || orgSim >= 0.5)) {
      if (!bestMatch || titleSim > bestMatch.similarity) {
        bestMatch = {
          activity: act,
          similarity: Number(titleSim.toFixed(2)),
          reason: `Closely matches existing ${act.category} submission "${act.title}" (${Math.round(titleSim * 100)}% overlap, ${Math.round(daysApart)}d apart).`,
        };
      }
    }
  }

  if (bestMatch) {
    return {
      isDuplicate: true,
      similarity: bestMatch.similarity,
      matchedActivity: bestMatch.activity,
      reason: bestMatch.reason,
    };
  }

  return { isDuplicate: false, similarity: 0 };
}

export interface PrioritizedTask {
  id: string;
  title: string;
  subtitle: string;
  category: 'attendance_risk' | 'assignment' | 'opportunity_deadline' | 'project_milestone';
  priority: 'critical' | 'high' | 'medium';
  urgencyScore: number;
  href: string;
}

/**
 * Deterministic task & deadline prioritizer combining attendance risk (< 75%),
 * pending assignments, closing bookmarked opportunities, and project milestones.
 */
export function prioritizeStudentTasks(input: {
  subjects: AcademicSubject[];
  assignments: AcademicAssignment[];
  opportunities: Opportunity[];
  applications: OpportunityApplication[];
  projects: CampusProject[];
  now?: Date;
}): PrioritizedTask[] {
  const now = input.now || new Date();
  const tasks: PrioritizedTask[] = [];

  // 1. Subject attendance deficit alerts (< 75%)
  for (const sub of input.subjects) {
    if (sub.total_classes <= 0) continue;
    const pct = (sub.attended_classes / sub.total_classes) * 100;
    if (pct < 75) {
      const classesNeeded = Math.max(1, Math.ceil((0.75 * sub.total_classes - sub.attended_classes) / 0.25));
      tasks.push({
        id: `att-${sub.id}`,
        title: `Attendance below 75% in ${sub.code}`,
        subtitle: `Currently ${pct.toFixed(1)}% (${sub.attended_classes}/${sub.total_classes}) — attend next ${classesNeeded} class(es) to recover`,
        category: 'attendance_risk',
        priority: pct < 65 ? 'critical' : 'high',
        urgencyScore: pct < 65 ? 98 : 88,
        href: '/academics',
      });
    }
  }

  // 2. Pending academic assignments ranked by due date
  for (const asg of input.assignments) {
    if (asg.status === 'submitted' || asg.status === 'graded') continue;
    const daysLeft = diffDays(asg.due_date, now);
    const priority: PrioritizedTask['priority'] = daysLeft <= 1 ? 'critical' : daysLeft <= 5 ? 'high' : 'medium';
    const urgencyScore = daysLeft <= 0 ? 96 : Math.max(40, 90 - daysLeft * 5);
    tasks.push({
      id: `asg-${asg.id}`,
      title: `${asg.subject_code}: ${asg.title}`,
      subtitle: daysLeft < 0 ? `Overdue by ${Math.abs(daysLeft)} day(s)` : daysLeft === 0 ? 'Due today' : `Due in ${daysLeft} day(s) (${asg.due_date})`,
      category: 'assignment',
      priority,
      urgencyScore,
      href: '/academics',
    });
  }

  // 3. Bookmarked opportunities closing within 14 days
  const bookmarkedIds = new Set(input.applications.filter((a) => a.status === 'bookmarked').map((a) => a.opportunity_id));
  for (const opp of input.opportunities) {
    if (!bookmarkedIds.has(opp.id)) continue;
    const daysLeft = diffDays(opp.deadline, now);
    if (daysLeft >= 0 && daysLeft <= 14) {
      tasks.push({
        id: `opp-${opp.id}`,
        title: `Apply before deadline: ${opp.title}`,
        subtitle: `${opp.organization} closes in ${daysLeft} day(s)`,
        category: 'opportunity_deadline',
        priority: daysLeft <= 3 ? 'critical' : 'high',
        urgencyScore: Math.max(55, 88 - daysLeft * 3),
        href: '/opportunities',
      });
    }
  }

  // 4. Incomplete project milestones
  for (const proj of input.projects) {
    if (proj.status === 'completed') continue;
    const pendingMs = proj.milestones.filter((m) => !m.is_completed);
    if (pendingMs.length > 0) {
      tasks.push({
        id: `proj-${proj.id}`,
        title: `Complete milestone for ${proj.title}`,
        subtitle: `Next: "${pendingMs[0].title}" (${pendingMs.length} remaining)`,
        category: 'project_milestone',
        priority: 'medium',
        urgencyScore: 50,
        href: '/projects',
      });
    }
  }

  return tasks.sort((a, b) => b.urgencyScore - a.urgencyScore);
}

export interface AchievementSummary {
  verifiedActivitiesCount: number;
  certificatesCount: number;
  projectsCount: number;
  leadershipRolesCount: number;
  topSkills: string[];
  highlights: string[];
  readinessScore: number;
}

/**
 * Generates deterministic student achievement summaries strictly from verified/active records.
 */
export function synthesizeAchievementSummary(input: {
  profile: Profile;
  studentProfile?: StudentAcademicProfile;
  activities: StudentActivity[];
  certificates: Certificate[];
  projects: CampusProject[];
  memberships: ClubMembership[];
  clubs: CampusClub[];
}): AchievementSummary {
  const verifiedActs = input.activities.filter((a) => a.verification_status === 'approved');
  const activeCerts = input.certificates.filter((c) => c.status !== 'revoked');
  const leadershipRoles = input.memberships.filter(
    (m) => m.status === 'approved' && ['president', 'vice_president', 'secretary', 'lead', 'coordinator'].includes(m.role)
  );

  const skillFreq = new Map<string, number>();
  [...(input.studentProfile?.skills || []), ...verifiedActs.flatMap((a) => a.skills_gained), ...input.projects.flatMap((p) => p.tech_stack)].forEach((sk) => {
    const clean = sk.trim();
    if (!clean) return;
    skillFreq.set(clean, (skillFreq.get(clean) || 0) + 1);
  });

  const topSkills = Array.from(skillFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name]) => name);

  const highlights: string[] = [];
  if (verifiedActs.length > 0) {
    const categories = Array.from(new Set(verifiedActs.map((a) => a.category)));
    highlights.push(
      `Earned faculty verification on ${verifiedActs.length} campus ${verifiedActs.length === 1 ? 'activity' : 'activities'} across ${categories.slice(0, 3).join(', ')}.`
    );
  }
  if (activeCerts.length > 0) {
    highlights.push(`Holds ${activeCerts.length} cryptographically verifiable credential${activeCerts.length === 1 ? '' : 's'}.`);
  }
  if (leadershipRoles.length > 0) {
    const clubMap = new Map(input.clubs.map((c) => [c.id, c.name]));
    const rolesSummary = leadershipRoles
      .slice(0, 2)
      .map((r) => `${r.role.replace('_', ' ')} at ${clubMap.get(r.club_id) || 'Campus Chapter'}`)
      .join('; ');
    highlights.push(`Campus leadership: ${rolesSummary}.`);
  }
  if (input.projects.length > 0) {
    const completed = input.projects.filter((p) => p.status === 'completed' || p.faculty_review).length;
    highlights.push(
      `Built ${input.projects.length} documented project${input.projects.length === 1 ? '' : 's'}${completed > 0 ? ` (${completed} completed/faculty-reviewed)` : ''}.`
    );
  }

  const score = Math.min(
    100,
    Math.round(
      Math.min(35, verifiedActs.length * 10) +
        Math.min(25, activeCerts.length * 10) +
        Math.min(20, input.projects.length * 8) +
        Math.min(10, leadershipRoles.length * 10) +
        Math.min(10, (input.studentProfile?.skills.length || 0) * 2)
    )
  );

  return {
    verifiedActivitiesCount: verifiedActs.length,
    certificatesCount: activeCerts.length,
    projectsCount: input.projects.length,
    leadershipRolesCount: leadershipRoles.length,
    topSkills,
    highlights,
    readinessScore: score,
  };
}

export interface EventRiskInsight {
  eventId: string;
  eventCode: string;
  title: string;
  collegeName: string;
  severity: 'high' | 'medium';
  reason: string;
  registrationRate: number;
  attendanceRate: number | null;
  recommendation: string;
}

/**
 * Detects low-participation or operationally at-risk events from real telemetry.
 */
export function detectLowParticipationEvents(events: EventRecord[], now = new Date()): EventRiskInsight[] {
  const insights: EventRiskInsight[] = [];

  for (const ev of events) {
    if (ev.status === 'cancelled' || ev.status === 'rejected' || ev.status === 'draft') continue;
    const expected = Math.max(1, ev.expected_participants || 50);
    const regRate = Number(((ev.actual_registrations || 0) / expected).toFixed(2));
    const daysToStart = diffDays(ev.start_date, now);

    // 1. Upcoming/live event with low registration fill (< 45%)
    if (['approved', 'scheduled', 'live'].includes(ev.status) && regRate < 0.45 && daysToStart <= 10) {
      insights.push({
        eventId: ev.id,
        eventCode: ev.event_code,
        title: ev.title,
        collegeName: ev.college_name || 'Campus Chapter',
        severity: regRate < 0.25 || daysToStart <= 3 ? 'high' : 'medium',
        reason: `Low registration fill: ${ev.actual_registrations}/${expected} (${Math.round(regRate * 100)}%) with ${Math.max(0, daysToStart)}d until start.`,
        registrationRate: regRate,
        attendanceRate: null,
        recommendation: 'Trigger targeted class outreach and partner-club co-promotion.',
      });
      continue;
    }

    // 2. Completed/post-event with low turnout compared to registrations (< 50%)
    if (
      ['completed', 'proof_pending', 'verification_pending', 'verified'].includes(ev.status) &&
      ev.actual_registrations > 0
    ) {
      const attRate = Number((ev.actual_participants / ev.actual_registrations).toFixed(2));
      if (attRate < 0.5) {
        insights.push({
          eventId: ev.id,
          eventCode: ev.event_code,
          title: ev.title,
          collegeName: ev.college_name || 'Campus Chapter',
          severity: attRate < 0.35 ? 'high' : 'medium',
          reason: `High drop-off: ${ev.actual_participants} attended out of ${ev.actual_registrations} registered (${Math.round(attRate * 100)}%).`,
          registrationRate: regRate,
          attendanceRate: attRate,
          recommendation: 'Add T-24h reminder notifications and QR check-in incentives.',
        });
      }
    }
  }

  return insights.sort((a, b) => (a.severity === b.severity ? a.registrationRate - b.registrationRate : a.severity === 'high' ? -1 : 1));
}
