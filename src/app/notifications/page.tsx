import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Bell, ArrowRight } from 'lucide-react';

export default async function NotificationsPage() {
  const user = await requirePageAuth();
  const notifications = db.getNotifications(user.id);

  return (
    <AppShell>
      <div className="space-y-6 max-w-3xl">
        <PageHeader
          title="Notifications"
          description="Operational alerts, approval updates, registration confirmations, and verification logs."
        />

        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You are all caught up"
            description="No pending notifications for your account."
          />
        ) : (
          <Card className="divide-y divide-[var(--border)]">
            {notifications.map((n) => (
              <div key={n.id} className="p-4 flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-[var(--text-main)]">{n.title}</p>
                    {!n.is_read && <Badge variant="info" size="sm">Unread</Badge>}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{n.message}</p>
                  <p className="text-[11px] font-mono text-[var(--text-muted)]">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>

                {n.entity_id && n.entity_type === 'event' && (
                  <Link href={`/events/${n.entity_id}`}>
                    <Button size="sm" variant="outline">
                      View <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </Card>
        )}
      </div>
    </AppShell>
  );
}
