import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function CollaborationsPage() {
  const collabs = db.getCollaborations();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Campus Network / Collaborations"
          title="Cross-Campus Collaborations"
          description="Joint inter-college initiatives to scale technical outreach and workshops."
          actions={
            <Link href="/events/new">
              <Button size="sm" variant="primary">
                <PlusCircle className="w-3.5 h-3.5" />
                Propose Joint Event
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {collabs.map((c) => (
            <Card key={c.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="info">{c.event_code || 'ACT-2026-00042'}</Badge>
                <Badge variant="success">{c.status}</Badge>
              </div>

              <div>
                <Link
                  href={`/events/${c.event_code || 'ACT-2026-00042'}`}
                  className="font-semibold text-[var(--text-main)] text-base hover:text-[var(--accent)]"
                >
                  {c.event_title || 'CodeRush 2026: Inter-College Edition'}
                </Link>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{c.responsibility}</p>
              </div>

              <div className="pt-3 border-t border-[var(--border)] grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[11px] text-[var(--text-muted)] block">Host Lead</span>
                  <span className="font-medium text-[var(--text-main)]">{c.lead_user_name || 'Lead Ambassador'}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-muted)] block">Partner Chapter</span>
                  <span className="font-medium text-[var(--text-main)] truncate block">
                    {c.partner_college_name || 'Partner College'}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
