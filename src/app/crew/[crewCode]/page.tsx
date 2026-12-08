import React from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { EventCard } from '@/components/events/EventCard';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function CrewProfilePage({ params }: { params: { crewCode: string } }) {
  const profile = db.getProfiles().find((p) => p.crew_code.toUpperCase() === params.crewCode.toUpperCase());
  if (!profile) notFound();

  const userEvents = db.getEvents({ creatorId: profile.id });
  const verifiedCount = userEvents.filter((e) => e.status === 'verified').length;

  return (
    <AppShell>
      <div className="space-y-6">
        <Card className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center font-semibold text-lg text-[var(--text-main)]">
              {profile.full_name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <Badge variant="outline" size="sm">{profile.crew_code}</Badge>
              <h1 className="text-xl font-semibold text-[var(--text-main)] mt-1">{profile.full_name}</h1>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{profile.bio}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-[var(--bg-page)] border border-[var(--border)] rounded-md text-center">
              <span className="text-[var(--text-secondary)] block">Events organized</span>
              <span className="text-lg font-semibold tabular-nums">{userEvents.length}</span>
            </div>
            <div className="p-3 bg-[var(--bg-page)] border border-[var(--border)] rounded-md text-center">
              <span className="text-[var(--text-secondary)] block">Verified</span>
              <span className="text-lg font-semibold text-[var(--success)] tabular-nums">{verifiedCount}</span>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--text-main)]">Events by {profile.full_name}</h2>
          {userEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userEvents.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center text-xs text-[var(--text-secondary)]">
              No public events recorded yet.
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
