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

  const winners = db.getEventWinners(ev.id);
  return NextResponse.json({ success: true, data: winners });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const ev = db.getEventById(params.id) || db.getEventByCode(params.id);
    if (!ev) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }
    if (!can_upload_proof(user, ev) && !is_analyst(user)) {
      return NextResponse.json({ success: false, error: 'Forbidden: Only event organizers or staff can record winners' }, { status: 403 });
    }

    const body = await req.json();
    if (!body.name || !body.hacker_rank_email || !body.rank) {
      return NextResponse.json({ success: false, error: 'name, rank, and hacker_rank_email are required' }, { status: 400 });
    }

    const win = db.addWinner({
      event_id: ev.id,
      participant_id: body.participant_id,
      name: String(body.name).trim(),
      rank: Number(body.rank),
      hacker_rank_email: String(body.hacker_rank_email).trim().toLowerCase(),
      email_verified: true,
      identity_verified: false,
      reward_status: 'verification_required',
      notes: body.notes,
    });

    return NextResponse.json({ success: true, data: win }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
