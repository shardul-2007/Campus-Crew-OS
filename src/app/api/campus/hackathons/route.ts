import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requireRole } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { validateSafeUrl } from '@/lib/security/upload';
import { isCollegeAdmin } from '@/lib/permissions/rbac';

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
      if (!body.title || String(body.title).trim().length < 3) {
        return NextResponse.json({ success: false, error: 'Hackathon title (min 3 chars) is required' }, { status: 400 });
      }
      const h = campusRepo.createHackathon(user.id, {
        institution_id: user.institution_id || user.college_id,
        title: String(body.title).trim(),
        organizer: String(body.organizer || user.institution_name || 'Campus Organizer').trim(),
        scope: body.scope || 'college',
        description: String(body.description || '').trim(),
        themes: Array.isArray(body.themes) ? body.themes : ['General Innovation'],
        prize_pool: body.prize_pool ? String(body.prize_pool) : undefined,
        min_team_size: Math.max(1, Number(body.min_team_size) || 1),
        max_team_size: Math.min(10, Math.max(1, Number(body.max_team_size) || 4)),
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
      const hack = campusRepo.getHackathonById(body.hackathonId);
      if (!hack) {
        return NextResponse.json({ success: false, error: 'Hackathon not found' }, { status: 404 });
      }
      const team = campusRepo.createHackathonTeam(body.hackathonId, user.id, String(body.name).trim(), body.lookingFor || []);
      return NextResponse.json({ success: true, data: team }, { status: 201 });
    }

    if (action === 'join_team') {
      if (!body.teamIdOrCode) {
        return NextResponse.json({ success: false, error: 'teamIdOrCode is required' }, { status: 400 });
      }
      // Enforce team size constraint before joining
      const allHacks = campusRepo.getHackathons();
      const candidateTeam = allHacks
        .flatMap((h) => campusRepo.getHackathonTeams(h.id))
        .find((t) => t.id === body.teamIdOrCode || t.invite_code === body.teamIdOrCode);
      if (!candidateTeam) return NextResponse.json({ success: false, error: 'Team not found' }, { status: 404 });

      const parentHack = campusRepo.getHackathonById(candidateTeam.hackathon_id);
      const isAlreadyMember = candidateTeam.members.some((m) => m.user_id === user.id);
      if (!isAlreadyMember && parentHack && candidateTeam.members.length >= parentHack.max_team_size) {
        return NextResponse.json(
          { success: false, error: `Team has reached the maximum size of ${parentHack.max_team_size} members.` },
          { status: 400 }
        );
      }

      const team = campusRepo.joinHackathonTeam(body.teamIdOrCode, user.id, body.role || 'Developer');
      return NextResponse.json({ success: true, data: team });
    }

    if (action === 'submit_project') {
      const safeGithub = validateSafeUrl(body.github_url);
      if (!safeGithub || !body.hackathon_id || !body.team_id || !body.project_title) {
        return NextResponse.json({ success: false, error: 'Valid hackathon_id, team_id, project_title, and github_url required' }, { status: 400 });
      }
      const teams = campusRepo.getHackathonTeams(body.hackathon_id);
      const targetTeam = teams.find((t) => t.id === body.team_id);
      if (!targetTeam) {
        return NextResponse.json({ success: false, error: 'Team not found for this hackathon' }, { status: 404 });
      }
      const isTeamMember = targetTeam.members.some((m) => m.user_id === user.id && m.status === 'accepted') || targetTeam.leader_id === user.id;
      if (!isTeamMember && !isCollegeAdmin(user)) {
        return NextResponse.json({ success: false, error: 'Forbidden: Only team members can submit for this team' }, { status: 403 });
      }

      const sub = campusRepo.submitHackathonProject({
        hackathon_id: body.hackathon_id,
        team_id: body.team_id,
        project_title: String(body.project_title).trim(),
        tagline: String(body.tagline || '').trim(),
        description: String(body.description || '').trim(),
        tech_stack: Array.isArray(body.tech_stack) ? body.tech_stack : [],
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
