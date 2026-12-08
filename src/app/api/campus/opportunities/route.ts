import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requireRole, getCurrentUser } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { validateSafeUrl } from '@/lib/security/upload';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const workMode = searchParams.get('workMode') || undefined;
    const q = searchParams.get('q') || undefined;

    const opportunities = campusRepo.getOpportunities({ category, workMode, q });
    const user = await getCurrentUser();
    const applications = user ? campusRepo.getUserApplications(user.id) : [];

    return NextResponse.json({ success: true, data: { opportunities, applications } });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(['faculty', 'placement_cell', 'college_admin', 'super_admin', 'club_admin']);
    const body = await req.json();
    const safeUrl = validateSafeUrl(body.official_url);
    if (!body.title || !body.organization || !body.category || !safeUrl) {
      return NextResponse.json({ success: false, error: 'title, organization, category, and valid official_url are required.' }, { status: 400 });
    }

    const created = campusRepo.createOpportunity(user.id, {
      title: String(body.title).trim(),
      organization: String(body.organization).trim(),
      category: body.category,
      description: String(body.description || ''),
      eligibility: String(body.eligibility || 'Open to eligible students'),
      required_skills: Array.isArray(body.required_skills) ? body.required_skills : [],
      location: String(body.location || 'Remote'),
      work_mode: body.work_mode || 'remote',
      compensation: body.compensation ? String(body.compensation) : undefined,
      deadline: body.deadline || new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0],
      official_url: safeUrl,
      verification_status: 'verified',
      source: body.source || user.institution_name || 'Campus Placement / Faculty',
      institution_id: user.institution_id || user.college_id,
      is_sample_data: false,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const { opportunityId, status, notes } = body || {};
    if (!opportunityId || !['bookmarked', 'applied', 'shortlisted', 'interview', 'offered', 'rejected'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Valid opportunityId and status are required.' }, { status: 400 });
    }
    const app = campusRepo.upsertApplication(user.id, opportunityId, status, notes);
    return NextResponse.json({ success: true, data: app });
  } catch (err) {
    return handleApiError(err);
  }
}
