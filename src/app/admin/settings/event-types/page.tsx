import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default async function AdminEventTypesPage() {
  await requirePageAuth(['admin']);

  const eventTypes = db.getEventTypes();

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader
          breadcrumb="Admin / Settings / Event Types"
          title="Event Types Configuration"
          description="Configured event formats with minimum planning lead times."
          actions={
            <Link href="/admin/settings">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </Button>
            </Link>
          }
        />

        <Card className="overflow-hidden">
          <div className="divide-y divide-[var(--border)]">
            {eventTypes.map((et) => (
              <div key={et.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div>
                  <h3 className="font-medium text-[var(--text-main)] text-sm">{et.name}</h3>
                  <p className="text-[var(--text-secondary)] mt-0.5">{et.description}</p>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] mt-1 block">
                    Slug: {et.slug} • Min Lead Time: {et.min_lead_time_days} days
                  </span>
                </div>
                <Badge variant={et.is_active ? 'success' : 'default'}>
                  {et.is_active ? 'Active' : 'Disabled'}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
