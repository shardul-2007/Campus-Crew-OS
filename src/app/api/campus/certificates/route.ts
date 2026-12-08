import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { requireRole } from '@/lib/auth/session';
import { handleApiError, paginate, parsePagination } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';
import { db } from '@/lib/db/store';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    if (code) {
      const result = campusRepo.verifyCertificatePublic(code);
      if (!result) return NextResponse.json({ success: false, error: 'Certificate not found' }, { status: 404 });
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const verifyUrl = `${baseUrl}/certificates/verify/${result.certificate.certificate_code || result.certificate.id}`;
      const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 180, margin: 1 });
      return NextResponse.json({ success: true, data: { ...result, qrDataUrl, verifyUrl } });
    }

    const { page, limit } = parsePagination(searchParams, 50, 200);
    const paged = paginate(db.getEventCertificates(), page, limit);
    return NextResponse.json({ success: true, data: paged.data, pagination: paged.pagination });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const issuer = await requireRole(['event_organizer', 'club_admin', 'faculty', 'college_admin', 'super_admin']);
    const body = await req.json();
    if (!body.recipient_name || !body.title) {
      return NextResponse.json({ success: false, error: 'recipient_name and title are required' }, { status: 400 });
    }
    const cert = campusRepo.issueUniversalCertificate({
      userId: body.user_id,
      eventId: body.event_id,
      recipientName: String(body.recipient_name).trim(),
      recipientEmail: body.recipient_email,
      title: String(body.title).trim(),
      issuerName: body.issuer_name || issuer.institution_name || 'Campus Crew OS Verified Issuer',
      certificateType: body.certificate_type || 'achievement',
    });
    return NextResponse.json({ success: true, data: cert }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(['faculty', 'college_admin', 'super_admin']);
    const body = await req.json();
    if (!body.code || !body.reason) {
      return NextResponse.json({ success: false, error: 'code and revocation reason are required' }, { status: 400 });
    }
    const cert = campusRepo.revokeCertificate(body.code, admin.id, String(body.reason));
    if (!cert) return NextResponse.json({ success: false, error: 'Certificate not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: cert });
  } catch (err) {
    return handleApiError(err);
  }
}
