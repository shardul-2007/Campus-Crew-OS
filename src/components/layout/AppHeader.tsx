'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Bell, LogIn, User, LogOut, ChevronRight } from 'lucide-react';
import { Profile } from '@/types/database';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { normalizeRole } from '@/lib/permissions/roles';
import { logoutUser } from '@/lib/actions/auth';

interface Props {
  currentUser: Profile | null;
  unreadCount?: number;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/discover': 'Discover',
  '/activities': 'Activities',
  '/events': 'Events',
  '/hackathons': 'Hackathons',
  '/communities': 'Communities',
  '/opportunities': 'Opportunities',
  '/projects': 'Projects',
  '/academics': 'Academics',
  '/career': 'Career & Placements',
  '/certificates': 'Achievements & Certificates',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
  '/assistant': 'Campus Assistant',
  '/faculty': 'Faculty Workspace',
  '/super-admin': 'Platform Super Admin',
  '/colleges': 'Institutions',
  '/crew': 'Directory',
  '/leaderboard': 'Leaderboard',
  '/reports': 'Reports',
  '/rewards': 'Rewards',
  '/collaborations': 'Collaborations',
};

export function AppHeader({ currentUser, unreadCount = 0 }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const triggerSearch = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
  };

  const matchedTitle =
    Object.entries(ROUTE_TITLES).find(([path]) => pathname === path || pathname.startsWith(`${path}/`))?.[1] ||
    (pathname.startsWith('/portfolio/')
      ? 'Student Portfolio'
      : pathname.startsWith('/admin/')
      ? 'Administration'
      : 'Workspace');

  const handleLogout = async () => {
    setMenuOpen(false);
    await logoutUser();
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="h-14 border-b border-[var(--border)] bg-[var(--bg-surface)] px-4 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Breadcrumb & Page Title */}
      <div className="flex items-center gap-1.5 text-xs min-w-0">
        <span className="text-[var(--text-secondary)] hidden sm:inline">Campus Crew OS</span>
        <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] hidden sm:inline shrink-0" />
        <span className="font-medium text-[var(--text-main)] truncate">{matchedTitle}</span>
      </div>

      {/* Global Search + Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={triggerSearch}
          type="button"
          className="flex items-center gap-2 px-2.5 h-8 rounded-md bg-[var(--bg-page)] border border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] text-xs w-36 sm:w-56 md:w-64 justify-between transition-colors"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Search...</span>
          </span>
          <kbd className="hidden md:inline-block px-1.5 py-0.5 bg-[var(--bg-surface)] border border-[var(--border)] text-[10px] font-mono rounded text-[var(--text-muted)]">
            Ctrl K
          </kbd>
        </button>

        <ThemeToggle />

        {currentUser ? (
          <>
            <Link
              href="/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative h-8 w-8 inline-flex items-center justify-center rounded-md bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)] transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-[var(--accent)] text-white text-[10px] font-semibold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-label="Open account menu"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 h-8 pl-1.5 pr-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs transition-colors"
              >
                <span className="w-5 h-5 rounded bg-[var(--primary)] text-[var(--primary-fg)] font-semibold text-[10px] flex items-center justify-center">
                  {currentUser.full_name.slice(0, 2).toUpperCase()}
                </span>
                <span className="hidden sm:inline font-medium text-[var(--text-main)] max-w-[110px] truncate">
                  {currentUser.full_name}
                </span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Account actions"
                  className="absolute right-0 mt-1.5 w-56 bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg shadow-lg py-1.5 z-50 text-xs"
                >
                  <div className="px-3 py-2 border-b border-[var(--border)]">
                    <p className="font-semibold text-[var(--text-main)] truncate">{currentUser.full_name}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] capitalize">
                      {normalizeRole(currentUser.role).replace('_', ' ')}
                    </p>
                  </div>
                  <Link
                    href={`/portfolio/${currentUser.handle || currentUser.crew_code}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-[var(--text-main)] hover:bg-[var(--bg-subtle)]"
                  >
                    <User className="w-3.5 h-3.5 text-[var(--text-secondary)]" /> My Profile
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-[var(--text-main)] hover:bg-[var(--bg-subtle)]"
                  >
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-[var(--danger)] hover:bg-[var(--bg-subtle)]"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link href="/login">
            <Button size="sm" variant="primary">
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
