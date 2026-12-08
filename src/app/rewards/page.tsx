import React from 'react';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function RewardsPage() {
  const rewards = db.getEventRewards();
  const policies = db.getRewardPolicies();
  const activePolicy = policies.find((p) => p.is_active) || policies[0];

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Governance / Rewards"
          title="Reward Management & Policy"
          description="Audit and track verified student awards dispatched to program leadership for activation."
        />

        {activePolicy && (
          <Card className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="success">Active Policy: {activePolicy.name}</Badge>
              <span className="text-xs text-[var(--text-secondary)]">
                Effective: {activePolicy.effective_from} to {activePolicy.effective_until}
              </span>
            </div>
            <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {activePolicy.description}
            </p>
            <div className="pt-2 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <span className="text-[11px] text-[var(--warning)] font-medium block mb-1">Rank 1 Award</span>
                <span className="text-[var(--text-main)] font-medium">{activePolicy.benefits.tier1_rank1}</span>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <span className="text-[11px] text-[var(--text-secondary)] font-medium block mb-1">Rank 2 Award</span>
                <span className="text-[var(--text-main)] font-medium">{activePolicy.benefits.tier1_rank2}</span>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <span className="text-[11px] text-[var(--text-secondary)] font-medium block mb-1">Rank 3 Award</span>
                <span className="text-[var(--text-main)] font-medium">{activePolicy.benefits.tier1_rank3}</span>
              </div>
            </div>
          </Card>
        )}

        <Card className="overflow-hidden">
          <div className="p-4 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              Submitted Reward Records ({rewards.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">Winner Name</th>
                  <th className="p-3 font-medium">Rank</th>
                  <th className="p-3 font-medium">Email</th>
                  <th className="p-3 font-medium">Reward Tier</th>
                  <th className="p-3 font-medium">Submission</th>
                  <th className="p-3 font-medium">Activation</th>
                  <th className="p-3 font-medium">Submitted At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {rewards.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                    <td className="p-3 font-medium text-[var(--text-main)]">{r.winner_name || 'Rank Winner'}</td>
                    <td className="p-3 font-mono font-semibold text-[var(--warning)]">#{r.winner_rank || 1}</td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">{r.winner_email || '—'}</td>
                    <td className="p-3 text-[var(--text-main)]">{r.reward_tier}</td>
                    <td className="p-3">
                      <Badge variant="info">{r.submission_status}</Badge>
                    </td>
                    <td className="p-3">
                      <Badge variant="default">{r.activation_status}</Badge>
                    </td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">
                      {new Date(r.submitted_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
