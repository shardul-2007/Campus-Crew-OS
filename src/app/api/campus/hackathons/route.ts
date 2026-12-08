import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requireRole } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { validateSafeUrl } from '@/lib/security/upload';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const hackathonId = searchParams.get('id');
    if (hackathonId) {
      const hackathon = campusRepo.getHackathonById(hackathonId);
      if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found' }, { status: 404 });
      return NextResponse.json({
        success: true,
        data: {
          hackathon,
          teams: campusRepo.getHackathonTeams(hackathon.id),
          submissions: campusRepo.getHackathonSubmissions(hackathon.id),
        },
      });
    }
    return NextResponse.json({ success: true, data: campusRepo.getHackathons() });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action;

    if (action === 'create_hackathon') {
      const user = await requireRole(['event_organizer', 'club_admin', 'faculty', 'college_admin', 'super_admin']);
      const h = campusRepo.createHackathon(user.id, {
        institution_id: user.institution_id || user.college_id,
        title: body.title,
        organizer: body.organizer || user.institution_name || 'Campus Organizer',
        scope: body.scope || 'college',
        description: body.description || '',
        themes: body.themes || ['General Innovation'],
        prize_pool: body.prize_pool,
        min_team_size: Number(body.min_team_size) || 1,
        max_team_size: Number(body.max_team_size) || 4,
        registration_deadline: body.registration_deadline || '2027-02-01',
        submission_deadline: body.submission_deadline || '2027-02-10',
        status: 'open',
        is_sample_data: false,
      });
      return NextResponse.json({ success: true, data: h }, { status: 201 });
    }

    const user = await requireAuth();

    if (action === 'create_team') {
      if (!body.hackathonId || !body.name) {
        return NextResponse.json({ success: false, error: 'hackathonId and team name are required' }, { status: 400 });
      }
      const team = campusRepo.createHackathonTeam(body.hackathonId, user.id, body.name, body.lookingFor || []);
      return NextResponse.json({ success: true, data: team }, { status: 201 });
    }

    if (action === 'join_team') {
      const team = campusRepo.joinHackathonTeam(body.teamIdOrCode, user.id, body.role || 'Developer');
      if (!team) return NextResponse.json({ success: false, error: 'Team not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: team });
    }

    if (action === 'submit_project') {
      const safeGithub = validateSafeUrl(body.github_url);
      if (!safeGithub || !body.hackathon_id || !body.team_id || !body.project_title) {
        return NextResponse.json({ success: false, error: 'Valid hackathon_id, team_id, project_title, and github_url required' }, { status: 400 });
      }
      const sub = campusRepo.submitHackathonProject({
        hackathon_id: body.hackathon_id,
        team_id: body.team_id,
        project_title: body.project_title,
        tagline: body.tagline || '',
        description: body.description || '',
        tech_stack: body.tech_stack || [],
        github_url: safeGithub,
        demo_url: validateSafeUrl(body.demo_url) || undefined,
        presentation_url: validateSafeUrl(body.presentation_url) || undefined,
      });
      if (!sub) return NextResponse.json({ success: false, error: 'Team not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: sub }, { status: 201 });
    }

    if (action === 'evaluate_submission') {
      const judge = await requireRole(['faculty', 'event_organizer', 'college_admin', 'super_admin']);
      const updated = campusRepo.evaluateHackathonSubmission(body.submissionId, judge.id, {
        innovation: Math.min(10, Math.max(1, Number(body.innovation) || 8)),
        execution: Math.min(10, Math.max(1, Number(body.execution) || 8)),
        impact: Math.min(10, Math.max(1, Number(body.impact) || 8)),
        presentation: Math.min(10, Math.max(1, Number(body.presentation) || 8)),
        feedback: String(body.feedback || 'Evaluated by panel.'),
      });
      if (!updated) return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: false, error: 'Unsupported action' }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}
