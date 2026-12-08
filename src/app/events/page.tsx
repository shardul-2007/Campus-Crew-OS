import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { EventCard } from '@/components/events/EventCard';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Search, Download, CalendarDays } from 'lucide-react';

interface Props {
  searchParams: {
    status?: string;
    type?: string;
    college?: string;
    platform?: string;
    q?: string;
    risk?: string;
  };
}

export default async function EventsPage({ searchParams }: Props) {
  const eventTypes = db.getEventTypes();
  const colleges = db.getColleges();

  const events = db.getEvents({
    status: searchParams.status,
    eventType: searchParams.type,
    collegeId: searchParams.college,
    platform: searchParams.platform,
    search: searchParams.q,
    risk: searchParams.risk,
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Events"
          description="Browse, filter, and manage campus events, registrations, and verification workflows."
          actions={
            <>
              <a href="/api/export" download>
                <Button size="sm" variant="outline">
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </Button>
              </a>
              <Link href="/events/new">
                <Button size="sm" variant="primary">
                  <Plus className="w-3.5 h-3.5" /> Create event
                </Button>
              </Link>
            </>
          }
        />

        <Card className="p-3">
          <form method="GET" action="/events" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-2.5" />
              <input
                type="text"
                name="q"
                defaultValue={searchParams.q || ''}
                placeholder="Search title, code, or college..."
                className="ui-input pl-8 text-xs"
              />
            </div>

            <select name="status" defaultValue={searchParams.status || 'all'} className="ui-input text-xs">
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
              <option value="scheduled">Scheduled</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
              <option value="verified">Verified</option>
            </select>

            <select name="type" defaultValue={searchParams.type || 'all'} className="ui-input text-xs">
              <option value="all">All formats</option>
              {eventTypes.map((et) => (
                <option key={et.id} value={et.id}>{et.name}</option>
              ))}
            </select>

            <div className="flex gap-2">
              <select name="college" defaultValue={searchParams.college || 'all'} className="ui-input text-xs flex-1">
                <option value="all">All institutions</option>
                {colleges.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <Button type="submit" size="sm" variant="primary">Filter</Button>
            </div>
          </form>
        </Card>

        {events.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No events match your filters"
            description="Try clearing filters or propose a new campus event."
            action={
              <Link href="/events/new">
                <Button size="sm" variant="primary">Create event</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
