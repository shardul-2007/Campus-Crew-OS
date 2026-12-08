import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { requireAuth, requireRole, getCurrentUser } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { campusRepo } from '@/lib/db/campus-repo';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    const regs = campusRepo.getEventRegistrations(params.id);
    // Only organizers/admins see full attendee email list; students only see their own registration + counts
    const isStaff = user && ['event_organizer', 'club_admin', 'faculty', 'college_admin', 'super_admin', 'analyst', 'admin'].includes(user.role);
    const mine = user ? regs.find((r) => r.user_id === user.id || r.participant_email === user.email) : null;
    const qrDataUrl = mine ? await QRCode.toDataURL(mine.qr_token, { width: 160, margin: 1 }) : null;

    return NextResponse.json({
      success: true,
      data: {
        totalRegistrations: regs.length,
        confirmedCount: regs.filter((r) => r.status === 'confirmed' || r.status === 'attended').length,
        waitlistedCount: regs.filter((r) => r.status === 'waitlisted').length,
        attendedCount: regs.filter((r) => r.status === 'attended').length,
        myRegistration: mine,
        myQrDataUrl: qrDataUrl,
        registrations: isStaff ? regs : [],
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const body = await req.json().catch(() => ({}));
    const result = campusRepo.registerForEvent({
      eventId: params.id,
      userId: user.id,
      name: body.name || user.full_name,
      email: body.email || user.email,
      teamName: body.teamName,
    });
    if (!result) return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    const qrDataUrl = await QRCode.toDataURL(result.registration.qr_token, { width: 160, margin: 1 });
    return NextResponse.json({ success: true, data: { ...result, qrDataUrl } }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const staff = await requireRole(['event_organizer', 'club_admin', 'faculty', 'college_admin', 'super_admin']);
    const body = await req.json();
    if (!body.qrToken) {
      return NextResponse.json({ success: false, error: 'qrToken required' }, { status: 400 });
    }
    const checked = campusRepo.checkInByQrToken(params.id, String(body.qrToken).trim(), staff.id);
    if (!checked) return NextResponse.json({ success: false, error: 'Invalid QR token for this event' }, { status: 404 });
    return NextResponse.json({ success: true, data: checked });
  } catch (err) {
    return handleApiError(err);
  }
}
