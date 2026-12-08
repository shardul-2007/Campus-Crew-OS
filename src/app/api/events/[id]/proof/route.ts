import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { requireAuth } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { can_upload_proof } from '@/lib/permissions/rbac';
import { validateUploadMetadata } from '@/lib/security/upload';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const ev = db.getEventById(params.id) || db.getEventByCode(params.id);
  if (!ev) {
    return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
  }

  const proofs = db.getEventProofs(ev.id);
  return NextResponse.json({ success: true, data: proofs });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const ev = db.getEventById(params.id) || db.getEventByCode(params.id);
    if (!ev) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }
    if (!can_upload_proof(user, ev)) {
      return NextResponse.json({ success: false, error: 'Forbidden: Only event organizers or reviewers can upload proof' }, { status: 403 });
    }

    const body = await req.json();
    const fileName = String(body.file_name || 'evidence.png');
    const mimeType = String(body.mime_type || 'image/png');
    const fileSize = body.file_size !== undefined ? Number(body.file_size) : 1024000;

    const metaCheck = validateUploadMetadata({ fileName, mimeType, fileSize });
    if (!metaCheck.valid) {
      return NextResponse.json({ success: false, error: metaCheck.error || 'Invalid upload metadata' }, { status: 400 });
    }

    const proof = db.addProof({
      event_id: ev.id,
      uploaded_by: user.id,
      proof_type: body.proof_type || 'event_photo',
      file_path: body.file_path || `event-proofs/${Date.now()}-${metaCheck.sanitizedName}`,
      file_name: metaCheck.sanitizedName || fileName,
      mime_type: mimeType,
      file_size: fileSize,
      description: String(body.description || 'Uploaded proof documentation').slice(0, 500),
    });

    return NextResponse.json({ success: true, data: proof }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
