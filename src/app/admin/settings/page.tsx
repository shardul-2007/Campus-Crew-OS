import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { CalendarDays, Gift, Shield, ArrowRight } from 'lucide-react';

export default async function AdminSettingsPage() {
  await requirePageAuth(['admin']);

  const eventTypes = db.getEventTypes();

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader
          breadcrumb="Admin / Settings"
          title="System Administration"
          description="Configure system formats, reward policies, and platform defaults."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/admin/settings/event-types" className="block group">
            <Card className="p-5 h-full hover:border-[var(--border-strong)] transition-colors space-y-3">
              <div className="w-9 h-9 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
                <CalendarDays className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                  Event Types Configuration
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Manage event formats, lead times, and platform recommendations.
                </p>
              </div>
              <span className="text-xs text-[var(--accent)] font-medium inline-flex items-center gap-1">
                Configure {eventTypes.length} formats <ArrowRight className="w-3 h-3" />
              </span>
            </Card>
          </Link>

          <Link href="/admin/settings/rewards" className="block group">
            <Card className="p-5 h-full hover:border-[var(--border-strong)] transition-colors space-y-3">
              <div className="w-9 h-9 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--warning)]">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                  Reward Policies & Tiers
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Define participant volume thresholds and digital certificate benefits.
                </p>
              </div>
              <span className="text-xs text-[var(--accent)] font-medium inline-flex items-center gap-1">
                Review policies <ArrowRight className="w-3 h-3" />
              </span>
            </Card>
          </Link>
        </div>

        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--success)]" />
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              Approved Brand Assets & Compliance
            </h3>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Organizers and ambassadors must use approved institutional brand assets and accurately label chapter events.
          </p>
          <div className="p-3 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-md text-xs text-[var(--text-secondary)] font-mono">
            Asset Bucket: storage.objects / brand-assets (Requires Administrator Sign-off)
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
