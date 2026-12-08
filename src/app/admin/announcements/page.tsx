import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function AdminAnnouncementsPage() {
  await requirePageAuth(['admin', 'analyst', 'program_manager']);

  const announcements = db.getAnnouncements();

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader
          breadcrumb="Admin / Announcements"
          title="Broadcast Announcements"
          description="Publish notices, event reminders, and policy updates to student chapters."
        />

        <div className="space-y-3">
          {announcements.map((ann) => (
            <Card key={ann.id} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-[var(--text-main)] text-base">{ann.title}</h2>
                <Badge
                  variant={ann.priority === 'high' || ann.priority === 'urgent' ? 'danger' : 'success'}
                >
                  {ann.priority} priority
                </Badge>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{ann.content}</p>
              <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] pt-2.5 border-t border-[var(--border)]">
                <span>Published by {ann.created_by_name || 'Administrator'}</span>
                <span>{new Date(ann.published_at).toLocaleDateString()}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
