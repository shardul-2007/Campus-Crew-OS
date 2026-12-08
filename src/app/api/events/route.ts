import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';
import { requireRole } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';
import { validateSafeUrl } from '@/lib/security/upload';

const createEventSchema = z.object({
  title: z.string().min(3).max(180),
  event_type_id: z.string().min(1),
  objective: z.string().max(1000).default('Campus technical activity'),
  description: z.string().max(4000).default('Organized student chapter event'),
  mode: z.enum(['online', 'offline', 'hybrid']).default('online'),
  venue: z.string().max(240).optional(),
  start_date: z.string().default(() => new Date(Date.now() + 86400000 * 7).toISOString()),
  end_date: z.string().default(() => new Date(Date.now() + 86400000 * 7 + 7200000).toISOString()),
  platform: z.enum(['HRW', 'HRC', 'Other']).default('HRW'),
  expected_participants: z.coerce.number().int().min(1).max(10000).default(50),
  registration_url: z.string().optional(),
  event_url: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || undefined;
  const eventType = searchParams.get('type') || undefined;
  const collegeId = searchParams.get('college') || undefined;
  const search = searchParams.get('q') || undefined;
  const platform = searchParams.get('platform') || undefined;
  const risk = searchParams.get('risk') || undefined;
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(200, Math.max(1, Number(searchParams.get('limit') || 100)));

  const events = db.getEvents({
    status,
    eventType,
    collegeId,
    search,
    platform,
    risk,
  });

  const total = events.length;
  const paginated = events.slice((page - 1) * limit, page * limit);

  return NextResponse.json({
    success: true,
    count: total,
    data: paginated,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole([
      'event_organizer',
      'club_admin',
      'faculty',
      'college_admin',
      'super_admin',
      'crew_member',
      'analyst',
      'admin',
    ]);
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0]?.message || 'Invalid event payload' }, { status: 400 });
    }
    const d = parsed.data;
    const newEvent = db.createEvent(
      {
        ...d,
        registration_url: validateSafeUrl(d.registration_url) || undefined,
        event_url: validateSafeUrl(d.event_url) || undefined,
      },
      user.id
    );
    return NextResponse.json({ success: true, data: newEvent }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
