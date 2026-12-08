import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { MapPin, Building2, ArrowRight } from 'lucide-react';

export default async function CrewDirectoryPage() {
  const members = db.getProfiles().filter((p) => p.role === 'crew_member' || p.role === 'student');

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Student & Ambassador Directory"
          description="Connect with students and chapter leads across partner institutions."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((cm) => (
            <Card key={cm.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center font-semibold text-xs text-[var(--text-main)] shrink-0">
                    {cm.full_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-[var(--text-main)]">{cm.full_name}</h3>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">{cm.crew_code}</span>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                  <p className="flex items-center gap-1.5 truncate">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{cm.college_name || 'Affiliated College'}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{cm.city || 'India'}{cm.state ? `, ${cm.state}` : ''}</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Class of {cm.graduation_year || 2027}</span>
                <Link href={`/portfolio/${cm.handle || cm.crew_code}`} className="font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                  Portfolio <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
