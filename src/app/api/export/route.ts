import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { requireAuth } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-helper';

function safeCsv(val: string | undefined | null): string {
  const s = (val || '').replace(/"/g, '""');
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe}"`;
}

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || undefined;
  const eventType = searchParams.get('type') || undefined;

  const events = db.getEvents({ status, eventType });
  const collegesMap = new Map(db.getColleges().map((c) => [c.id, c]));

  const headers = [
    'Event Code',
    'Event Name',
    'Event Type',
    'Crew Lead',
    'College',
    'City',
    'State',
    'Start Date',
    'Platform',
    'Registrations',
    'Participants',
    'Completed Submissions',
    'Completion Rate (%)',
    'Status',
    'Documentation Score (%)',
    'Risk Level'
  ];

  const rows = events.map((e) => {
    const col = e.college_id ? collegesMap.get(e.college_id) : undefined;
    return [
      safeCsv(e.event_code),
      safeCsv(e.title),
      safeCsv(e.event_type_name),
      safeCsv(e.created_by_name),
      safeCsv(e.college_name),
      safeCsv(col?.city),
      safeCsv(col?.state),
      safeCsv(e.start_date.split('T')[0]),
      safeCsv(e.platform),
      e.actual_registrations,
      e.actual_participants,
      e.completed_submissions,
      e.completion_rate,
      safeCsv(e.status.toUpperCase()),
      e.documentation_score || 0,
      safeCsv(e.risk_level || 'LOW')
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="campus_crew_events_${Date.now()}.csv"`
    }
  });
  } catch (err) {
    return handleApiError(err);
  }
}
