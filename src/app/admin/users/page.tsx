import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function AdminUsersPage() {
  await requirePageAuth(['admin']);

  const profiles = db.getProfiles();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Admin / Users"
          title="System User Management"
          description="Manage user accounts, institutional chapters, and platform roles."
        />

        <Card className="overflow-hidden">
          <div className="p-4 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              Registered Users ({profiles.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">User & Code</th>
                  <th className="p-3 font-medium">Email</th>
                  <th className="p-3 font-medium">Role</th>
                  <th className="p-3 font-medium">College / Chapter</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {profiles.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                    <td className="p-3">
                      <span className="font-medium text-[var(--text-main)] block">{p.full_name}</span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">{p.crew_code}</span>
                    </td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">{p.email}</td>
                    <td className="p-3">
                      <Badge
                        variant={
                          p.role === 'admin' ? 'danger' : p.role === 'analyst' ? 'info' : 'success'
                        }
                      >
                        {p.role.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-3 text-[var(--text-secondary)] truncate max-w-[180px]">
                      {p.college_name || '—'}
                    </td>
                    <td className="p-3">
                      <Badge variant={p.is_active ? 'success' : 'default'}>
                        {p.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">
                      {new Date(p.created_at).toLocaleDateString()}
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
