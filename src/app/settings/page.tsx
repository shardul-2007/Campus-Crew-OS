import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { normalizeRole } from '@/lib/permissions/rbac';

export default async function SettingsPage() {
  const user = await requirePageAuth();

  return (
    <AppShell>
      <div className="space-y-6 max-w-3xl">
        <PageHeader
          title="Settings"
          description="Account identity, institutional affiliation, and session security."
        />

        <Card>
          <CardHeader><CardTitle>Account profile</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium text-[var(--text-secondary)] mb-1">Full name</label>
              <input type="text" disabled defaultValue={user.full_name} className="ui-input opacity-80" />
            </div>
            <div>
              <label className="block font-medium text-[var(--text-secondary)] mb-1">Member ID</label>
              <input type="text" disabled defaultValue={user.crew_code} className="ui-input font-mono opacity-80" />
            </div>
            <div>
              <label className="block font-medium text-[var(--text-secondary)] mb-1">Email address</label>
              <input type="email" disabled defaultValue={user.email} className="ui-input font-mono opacity-80" />
            </div>
            <div>
              <label className="block font-medium text-[var(--text-secondary)] mb-1">Role</label>
              <input type="text" disabled defaultValue={normalizeRole(user.role).replace('_', ' ')} className="ui-input capitalize opacity-80" />
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium text-[var(--text-secondary)] mb-1">Institution</label>
              <input type="text" disabled defaultValue={user.institution_name || user.college_name || 'Partner Institution'} className="ui-input opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Session &amp; security</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-between text-xs">
            <div>
              <p className="font-medium text-[var(--text-main)]">HMAC-SHA256 Signed Session Cookie</p>
              <p className="text-[var(--text-secondary)] mt-0.5">Protected with httpOnly and sameSite=lax flags.</p>
            </div>
            <Badge variant="success" size="sm">Active</Badge>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
