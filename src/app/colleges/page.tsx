import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { MapPin, ArrowRight } from 'lucide-react';

export default async function CollegesPage() {
  const colleges = db.getColleges();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Institutions"
          description={`${colleges.length} connected colleges and university chapters on Campus Crew OS.`}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {colleges.map((col) => {
            const events = db.getEvents({ collegeId: col.id });
            return (
              <Card key={col.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <span className="text-[11px] font-medium text-[var(--text-secondary)]">{col.country}</span>
                  <h3 className="font-semibold text-[var(--text-main)] text-sm mt-1">{col.name}</h3>
                  <p className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] mt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{col.city}, {col.state}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">
                    <strong className="font-mono text-[var(--text-main)]">{events.length}</strong> events
                  </span>
                  <Link href={`/colleges/${col.id}`} className="font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                    Details <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
