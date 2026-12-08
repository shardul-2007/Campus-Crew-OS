import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { requireAuth } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { can_upload_proof, is_analyst } from '@/lib/permissions/rbac';
import { certificateProvider } from '@/lib/certificates/certificate-provider';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const ev = db.getEventById(params.id) || db.getEventByCode(params.id);
    if (!ev) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }
    if (!can_upload_proof(user, ev) && !is_analyst(user)) {
      return NextResponse.json({ success: false, error: 'Forbidden: Only event organizers or staff can issue certificates' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const type = body.type === 'winner' ? 'winner' : 'participation';
    const forceRegenerate = Boolean(body.forceRegenerate);
    const customItems = Array.isArray(body.items) ? body.items : undefined;

    const res = await certificateProvider.generateBulk(ev.id, type, customItems, forceRegenerate);

    return NextResponse.json({
      success: true,
      total: res.total,
      generated: res.generated,
      results: res.results,
      certificates: db.getEventCertificates(ev.id),
      stats: certificateProvider.getEligibilityStats(ev.id),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
