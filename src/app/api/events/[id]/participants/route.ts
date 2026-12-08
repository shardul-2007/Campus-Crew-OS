import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { requireAuth } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { can_upload_proof, is_analyst } from '@/lib/permissions/rbac';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const ev = db.getEventById(params.id) || db.getEventByCode(params.id);
  if (!ev) {
    return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
  }

  const participants = db.getEventParticipants(ev.id);
  return NextResponse.json({ success: true, count: participants.length, data: participants });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const ev = db.getEventById(params.id) || db.getEventByCode(params.id);
    if (!ev) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }
    if (!can_upload_proof(user, ev) && !is_analyst(user)) {
      return NextResponse.json({ success: false, error: 'Forbidden: Only event organizers or staff can add participants' }, { status: 403 });
    }

    const body = await req.json();
    if (!body.name || !body.hacker_rank_email) {
      return NextResponse.json({ success: false, error: 'name and hacker_rank_email are required' }, { status: 400 });
    }

    const part = db.addParticipant({
      event_id: ev.id,
      name: String(body.name).trim(),
      hacker_rank_email: String(body.hacker_rank_email).trim().toLowerCase(),
      email_verified: true,
      registration_status: body.registration_status || 'attended',
      submission_status: body.submission_status || 'completed',
      department: body.department || 'Computer Science',
      academic_year: body.academic_year || '3rd Year',
      college_name: body.college_name || ev.college_name || 'College',
      joined_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, data: part }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
