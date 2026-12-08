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

export default async function AdminRewardsConfigPage() {
  await requirePageAuth(['admin']);

  const policies = db.getRewardPolicies();

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader
          breadcrumb="Admin / Settings / Rewards"
          title="Reward Policies Configuration"
          description="Administrator-controlled thresholds and benefit tiers."
          actions={
            <Link href="/admin/settings">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </Button>
            </Link>
          }
        />

        <div className="space-y-4">
          {policies.map((p) => (
            <Card key={p.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-[var(--text-main)] text-base">{p.name}</h3>
                <Badge variant={p.is_active ? 'success' : 'default'}>
                  {p.is_active ? 'Active Policy' : 'Archived'}
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{p.description}</p>
              <div className="p-3.5 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-xs space-y-1.5">
                <p className="text-[var(--text-secondary)]">
                  Participant Threshold: <strong className="text-[var(--text-main)]">{p.participant_threshold}+ verified students</strong>
                </p>
                <p className="text-[var(--text-secondary)]">
                  Tier 1 Rank 1: <strong className="text-[var(--success)]">{p.benefits.tier1_rank1}</strong>
                </p>
                <p className="text-[var(--text-secondary)]">
                  Tier 1 Rank 2: <strong className="text-[var(--success)]">{p.benefits.tier1_rank2}</strong>
                </p>
                <p className="text-[var(--text-secondary)]">
                  Tier 1 Rank 3: <strong className="text-[var(--success)]">{p.benefits.tier1_rank3}</strong>
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
