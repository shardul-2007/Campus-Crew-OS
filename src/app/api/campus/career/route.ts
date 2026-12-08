import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requireRole } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { isPlacementCell } from '@/lib/permissions/rbac';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);
    const institutionId = searchParams.get('institutionId') || undefined;
    const drives = campusRepo.getPlacementDrives(institutionId);
    const canSeeAllApplicants = isPlacementCell(user);

    // Privacy control: students only see whether THEY applied, never other students' private records!
    const sanitized = drives.map((d) => ({
      ...d,
      applicant_count: d.applicants.length,
      my_application: d.applicants.find((a) => a.user_id === user.id) || null,
      applicants: canSeeAllApplicants ? d.applicants : [],
    }));

    return NextResponse.json({ success: true, data: sanitized });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const officer = await requireRole(['placement_cell', 'college_admin', 'super_admin']);
    const body = await req.json();
    if (!body.company_name || !body.role_title) {
      return NextResponse.json({ success: false, error: 'company_name and role_title required' }, { status: 400 });
    }
    const drive = campusRepo.createPlacementDrive(officer.id, {
      institution_id: officer.institution_id || officer.college_id || 'col-2',
      company_name: String(body.company_name),
      industry: String(body.industry || 'Technology'),
      role_title: String(body.role_title),
      package_lpa: body.package_lpa ? String(body.package_lpa) : undefined,
      min_cgpa: Number(body.min_cgpa) || 6.0,
      allowed_branches: Array.isArray(body.allowed_branches) ? body.allowed_branches : ['CSE', 'AIDS', 'ENTC'],
      drive_date: body.drive_date || '2027-02-15',
      deadline: body.deadline || '2027-02-05',
      status: 'open',
      is_sample_data: false,
    });
    return NextResponse.json({ success: true, data: drive }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    if (!body.driveId) {
      return NextResponse.json({ success: false, error: 'driveId required' }, { status: 400 });
    }
    const drive = campusRepo.applyToPlacementDrive(body.driveId, user.id);
    if (!drive) return NextResponse.json({ success: false, error: 'Placement drive not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: { id: drive.id, applied: true } });
  } catch (err) {
    return handleApiError(err);
  }
}
