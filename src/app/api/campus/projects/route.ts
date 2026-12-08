import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requireRole, getCurrentUser } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { validateSafeUrl } from '@/lib/security/upload';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope') || 'public';

    if (scope === 'mine') {
      const authUser = user || (await requireAuth());
      return NextResponse.json({ success: true, data: campusRepo.getProjects({ ownerId: authUser.id }) });
    }
    return NextResponse.json({ success: true, data: campusRepo.getProjects({ isPublic: true }) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    if (!body.title || !body.summary) {
      return NextResponse.json({ success: false, error: 'title and summary are required' }, { status: 400 });
    }
    const created = campusRepo.createProject(user.id, {
      title: String(body.title).trim(),
      summary: String(body.summary).trim(),
      description: String(body.description || body.summary),
      tech_stack: Array.isArray(body.tech_stack) ? body.tech_stack : [],
      team_members: Array.isArray(body.team_members) ? body.team_members : [user.full_name],
      github_url: validateSafeUrl(body.github_url) || undefined,
      live_url: validateSafeUrl(body.live_url) || undefined,
      docs_url: validateSafeUrl(body.docs_url) || undefined,
      status: body.status || 'in_progress',
      is_public: body.is_public ?? true,
      milestones: Array.isArray(body.milestones)
        ? body.milestones.map((m: string, idx: number) => ({
            id: `ms-${Date.now()}-${idx}`,
            title: m,
            is_completed: false,
          }))
        : [],
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?.action === 'faculty_review') {
      const faculty = await requireRole(['faculty', 'college_admin', 'super_admin']);
      const reviewed = campusRepo.reviewProject(body.projectId, faculty.id, String(body.review || ''));
      if (!reviewed) return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
      return NextResponse.json({ success: true, data: reviewed });
    }

    const user = await requireAuth();
    const updated = campusRepo.toggleProjectMilestone(body.projectId, body.milestoneId, user.id);
    if (!updated) return NextResponse.json({ success: false, error: 'Project not found or unauthorized' }, { status: 404 });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
