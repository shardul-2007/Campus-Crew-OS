import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { CommandPalette } from './CommandPalette';

interface Props {
  children: React.ReactNode;
}

export async function AppShell({ children }: Props) {
  const currentUser = await getCurrentUser();
  const notifications = currentUser ? db.getNotifications(currentUser.id) : [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] flex flex-col md:flex-row font-sans">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-md focus:bg-[var(--primary)] focus:text-[var(--primary-fg)] focus:text-xs"
      >
        Skip to main content
      </a>
      <CommandPalette />
      <AppSidebar currentUser={currentUser} />
      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader currentUser={currentUser} unreadCount={unreadCount} />
        <main id="main-content" className="flex-1 p-4 md:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
