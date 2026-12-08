import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth, requireRole, getCurrentUser } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { ACTIVITY_CATEGORIES } from '@/types/campus';
import { validateSafeUrl, validateUploadMetadata } from '@/lib/security/upload';
import { canVerifyActivity } from '@/lib/permissions/rbac';

const createActivitySchema = z.object({
  title: z.string().min(3).max(160),
  description: z.string().min(10).max(2000),
  category: z.enum(ACTIVITY_CATEGORIES),
  organizer: z.string().min(2).max(120),
  start_date: z.string().min(4),
  end_date: z.string().optional(),
  participation_type: z.enum(['participant', 'winner', 'organizer', 'speaker', 'volunteer', 'mentor', 'contributor']).default('participant'),
  position: z.string().max(100).optional(),
  skills_gained: z.array(z.string().max(40)).max(15).default([]),
  relevant_links: z.array(z.string()).max(5).default([]),
  visibility: z.enum(['public', 'institution', 'private']).default('public'),
  evidence_name: z.string().optional(),
  evidence_url: z.string().optional(),
  evidence_type: z.string().optional(),
  evidence_size: z.number().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope') || 'mine';
    const category = searchParams.get('category') || undefined;
    const verificationStatus = searchParams.get('status') || undefined;
    const q = searchParams.get('q') || undefined;

    if (scope === 'review') {
      await requireRole(['faculty', 'college_admin', 'super_admin']);
      const list = campusRepo.getActivities({ category, verificationStatus: verificationStatus || 'pending', q });
      return NextResponse.json({ success: true, data: list });
    }

    if (scope === 'public') {
      const list = campusRepo.getActivities({ category, visibility: 'public', verificationStatus: 'approved', q });
      return NextResponse.json({ success: true, data: list });
    }

    const authUser = user || (await requireAuth());
    const list = campusRepo.getActivities({ userId: authUser.id, category, verificationStatus, q });
    return NextResponse.json({ success: true, data: list });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = createActivitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }
    const d = parsed.data;
    const safeLinks = d.relevant_links.map(validateSafeUrl).filter((u): u is string => Boolean(u));

    const evidence = [];
    if (d.evidence_name && d.evidence_url) {
      const check = validateUploadMetadata({
        fileName: d.evidence_name,
        mimeType: d.evidence_type || 'application/pdf',
        fileSize: d.evidence_size || 1024,
      });
      const safeUrl = validateSafeUrl(d.evidence_url);
      if (!check.valid || !safeUrl) {
        return NextResponse.json({ success: false, error: check.error || 'Invalid evidence URL.' }, { status: 400 });
      }
      evidence.push({
        id: `evd-${Date.now()}`,
        file_name: check.sanitizedName || d.evidence_name,
        file_url: safeUrl,
        file_type: d.evidence_type || 'application/pdf',
        uploaded_at: new Date().toISOString(),
      });
    }

    const created = campusRepo.createActivity(user.id, {
      title: d.title,
      description: d.description,
      category: d.category,
      organizer: d.organizer,
      start_date: d.start_date,
      end_date: d.end_date,
      participation_type: d.participation_type,
      position: d.position,
      skills_gained: d.skills_gained,
      relevant_links: safeLinks,
      evidence,
      visibility: d.visibility,
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    if (!canVerifyActivity(user)) {
      return NextResponse.json({ success: false, error: 'Forbidden: Only faculty or admins can verify activities.' }, { status: 403 });
    }
    const body = await req.json();
    const { activityId, decision, notes } = body || {};
    if (!activityId || !['approved', 'rejected', 'changes_requested'].includes(decision)) {
      return NextResponse.json({ success: false, error: 'activityId and valid decision are required.' }, { status: 400 });
    }
    const updated = campusRepo.verifyActivity(activityId, user.id, decision, notes);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Activity not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Activity id required' }, { status: 400 });
    const ok = campusRepo.deleteActivity(id, user.id);
    if (!ok) return NextResponse.json({ success: false, error: 'Activity not found or unauthorized' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
