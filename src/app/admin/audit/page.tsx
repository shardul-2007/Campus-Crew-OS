import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function AuditLogPage() {
  await requirePageAuth(['admin', 'analyst']);

  const logs = db.getAuditLogs();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Admin / Audit Log"
          title="System Audit Trail"
          description="Immutable log of state changes, approvals, proposal submissions, proof verifications, and user sessions."
        />

        <Card className="overflow-hidden">
          <div className="p-4 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              Recorded Events ({logs.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">Timestamp</th>
                  <th className="p-3 font-medium">Actor</th>
                  <th className="p-3 font-medium">Action</th>
                  <th className="p-3 font-medium">Entity Type</th>
                  <th className="p-3 font-medium">Entity ID</th>
                  <th className="p-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                    <td className="p-3 font-mono text-[var(--text-secondary)] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span className="font-medium text-[var(--text-main)] block">{log.actor_name}</span>
                      <span className="text-[11px] text-[var(--text-muted)] font-mono">{log.actor_email}</span>
                    </td>
                    <td className="p-3">
                      <Badge variant="default" className="font-mono">
                        {log.action}
                      </Badge>
                    </td>
                    <td className="p-3 capitalize text-[var(--text-secondary)]">{log.entity_type}</td>
                    <td className="p-3 font-mono text-[var(--text-muted)] text-[11px] truncate max-w-[120px]">
                      {log.entity_id}
                    </td>
                    <td className="p-3 font-mono text-[11px] text-[var(--text-secondary)] truncate max-w-[200px]">
                      {log.new_values ? JSON.stringify(log.new_values) : '—'}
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
