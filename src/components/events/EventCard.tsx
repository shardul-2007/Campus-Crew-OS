import React from 'react';
import Link from 'next/link';
import { EventRecord } from '@/types/database';
import { EventStatusBadge } from './EventStatusBadge';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, MapPin, ArrowRight } from 'lucide-react';

interface Props {
  event: EventRecord;
}

export function EventCard({ event }: Props) {
  const startDate = new Date(event.start_date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-lg p-4 flex flex-col justify-between transition-colors">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-[var(--text-secondary)]">{event.event_code}</span>
          <EventStatusBadge status={event.status} />
        </div>

        <Link href={`/events/${event.event_code}`} className="block group">
          <h3 className="text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors line-clamp-1">
            {event.title}
          </h3>
        </Link>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" size="sm">{event.event_type_name || 'Event'}</Badge>
          <Badge variant="default" size="sm">{event.platform}</Badge>
          {event.risk_level === 'HIGH' && <Badge variant="danger" size="sm">High risk</Badge>}
        </div>

        <div className="text-xs text-[var(--text-secondary)] space-y-1 pt-1">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{startDate} · {event.mode}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{event.college_name || 'Campus Chapter'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>{event.actual_participants || 0} / {event.expected_participants} participants</span>
          </div>
        </div>
      </div>

      <div className="pt-3 mt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
        <span className="text-[var(--text-secondary)] font-mono">
          Stage: {event.lifecycle_stage}
        </span>
        <Link
          href={`/events/${event.event_code}`}
          className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
        >
          Open <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
