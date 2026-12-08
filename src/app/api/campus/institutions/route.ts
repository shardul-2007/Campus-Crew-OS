import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { db } from '@/lib/db/store';
import { validateSafeUrl } from '@/lib/security/upload';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const institutionId = searchParams.get('institutionId') || undefined;
    return NextResponse.json({
      success: true,
      data: {
        institutions: campusRepo.getInstitutions(),
        departments: campusRepo.getDepartments(institutionId),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole(['super_admin', 'college_admin']);
    const body = await req.json();

    if (body?.action === 'create_department') {
      const dept = campusRepo.createDepartment({
        institution_id: body.institution_id || admin.institution_id || 'col-2',
        name: String(body.name),
        code: String(body.code).toUpperCase(),
        hod_name: body.hod_name ? String(body.hod_name) : undefined,
      });
      return NextResponse.json({ success: true, data: dept }, { status: 201 });
    }

    if (admin.role !== 'super_admin' && admin.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden: Super Admin required to create institutions.' }, { status: 403 });
    }

    const inst = campusRepo.createInstitution({
      name: String(body.name),
      code: String(body.code || `INST-${Date.now().toString().slice(-4)}`).toUpperCase(),
      city: String(body.city || 'Pune'),
      state: String(body.state || 'Maharashtra'),
      country: String(body.country || 'India'),
      website: validateSafeUrl(body.website) || undefined,
    });
    return NextResponse.json({ success: true, data: inst }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(['college_admin', 'super_admin']);
    const body = await req.json();
    if (!body.userId || !body.role) {
      return NextResponse.json({ success: false, error: 'userId and role required' }, { status: 400 });
    }
    if (body.role === 'super_admin' && admin.role !== 'super_admin' && admin.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden: Only Super Admin can assign super_admin role.' }, { status: 403 });
    }
    const updated = db.updateProfile(body.userId, { role: body.role }, admin.id);
    if (!updated) return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    const { password_hash: _ph, ...safeUser } = updated;
    return NextResponse.json({ success: true, data: safeUser });
  } catch (err) {
    return handleApiError(err);
  }
}
