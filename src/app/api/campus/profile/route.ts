import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { db } from '@/lib/db/store';
import { campusRepo } from '@/lib/db/campus-repo';
import { validateSafeUrl } from '@/lib/security/upload';

export async function GET() {
  try {
    const user = await requireAuth();
    const { password_hash: _ph, ...safeUser } = user;
    const studentProfile = campusRepo.getStudentProfile(user.id);
    return NextResponse.json({ success: true, data: { user: safeUser, studentProfile } });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();

    const userUpdates: Record<string, any> = {};
    if (body.full_name) userUpdates.full_name = String(body.full_name).trim();
    if (body.bio !== undefined) userUpdates.bio = String(body.bio);
    if (body.course) userUpdates.course = String(body.course);
    if (body.graduation_year) userUpdates.graduation_year = Number(body.graduation_year);
    if (body.github_url !== undefined) userUpdates.github_url = validateSafeUrl(body.github_url) || '';
    if (body.linkedin_url !== undefined) userUpdates.linkedin_url = validateSafeUrl(body.linkedin_url) || '';

    if (Object.keys(userUpdates).length > 0) {
      db.updateProfile(user.id, userUpdates, user.id);
    }

    const sp = campusRepo.upsertStudentProfile(user.id, {
      headline: body.headline !== undefined ? String(body.headline) : undefined,
      bio: body.bio !== undefined ? String(body.bio) : undefined,
      academic_year: body.academic_year,
      semester: body.semester ? Number(body.semester) : undefined,
      graduation_year: body.graduation_year ? Number(body.graduation_year) : undefined,
      cgpa: body.cgpa !== undefined ? Number(body.cgpa) : undefined,
      skills: Array.isArray(body.skills) ? body.skills : undefined,
      interests: Array.isArray(body.interests) ? body.interests : undefined,
      github_url: body.github_url !== undefined ? validateSafeUrl(body.github_url) || '' : undefined,
      linkedin_url: body.linkedin_url !== undefined ? validateSafeUrl(body.linkedin_url) || '' : undefined,
      portfolio_url: body.portfolio_url !== undefined ? validateSafeUrl(body.portfolio_url) || '' : undefined,
      resume_url: body.resume_url !== undefined ? validateSafeUrl(body.resume_url) || '' : undefined,
      is_public: body.is_public !== undefined ? Boolean(body.is_public) : undefined,
      show_email: body.show_email !== undefined ? Boolean(body.show_email) : undefined,
      show_cgpa: body.show_cgpa !== undefined ? Boolean(body.show_cgpa) : undefined,
    });

    return NextResponse.json({ success: true, data: sp });
  } catch (err) {
    return handleApiError(err);
  }
}
