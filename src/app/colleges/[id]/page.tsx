import React from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { EventCard } from '@/components/events/EventCard';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { ExternalLink } from 'lucide-react';

export default async function CollegeDetailPage({ params }: { params: { id: string } }) {
  const college = db.getCollegeById(params.id);
  if (!college) notFound();

  const collegeEvents = db.getEvents({ collegeId: college.id });
  const ambassadors = db.getProfiles().filter((p) => (p.college_id || p.institution_id) === college.id);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb={`${college.city}, ${college.state}`}
          title={college.name}
          actions={
            college.website && (
              <a
                href={college.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
              >
                Official portal <ExternalLink className="w-3 h-3" />
              </a>
            )
          }
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="p-4">
            <p className="text-xs text-[var(--text-secondary)]">Total events</p>
            <p className="text-xl font-semibold mt-1 tabular-nums">{collegeEvents.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[var(--text-secondary)]">Members</p>
            <p className="text-xl font-semibold mt-1 tabular-nums">{ambassadors.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[var(--text-secondary)]">Participants</p>
            <p className="text-xl font-semibold mt-1 tabular-nums">
              {collegeEvents.reduce((acc, e) => acc + (e.actual_participants || 0), 0)}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[var(--text-secondary)]">Verified events</p>
            <p className="text-xl font-semibold text-[var(--success)] mt-1 tabular-nums">
              {collegeEvents.filter((e) => e.status === 'verified').length}
            </p>
          </Card>
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--text-main)]">Hosted events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {collegeEvents.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
