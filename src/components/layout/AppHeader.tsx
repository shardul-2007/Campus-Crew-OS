'use client';

import React from 'react';
import Link from 'next/link';
import { Search, Bell, Shield, Sparkles, LogIn } from 'lucide-react';
import { Profile } from '@/types/database';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { normalizeRole } from '@/lib/permissions/roles';

interface Props {
  currentUser: Profile | null;
  unreadCount?: number;
}

export function AppHeader({ currentUser, unreadCount = 0 }: Props) {
  const triggerSearch = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-4 md:px-8 flex items-center justify-between sticky top-0 z-30">
      <button
        onClick={triggerSearch}
        type="button"
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors text-xs w-44 md:w-80 justify-between"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Search Campus Crew OS...</span>
        </span>
        <kbd className="hidden md:inline-block px-1.5 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-mono rounded">
          Ctrl K
        </kbd>
      </button>

      <div className="flex items-center gap-2.5">
        <Link href="/assistant">
          <Button size="sm" variant="outline" className="hidden sm:inline-flex">
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
            <span>AI Assistant</span>
          </Button>
        </Link>

        <ThemeToggle />

        {currentUser ? (
          <>
            <Link
              href="/notifications"
              className="relative p-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 text-black text-[10px] font-black rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span className="font-medium capitalize text-slate-700 dark:text-slate-300">
                {normalizeRole(currentUser.role).replace('_', ' ')}
              </span>
            </div>
          </>
        ) : (
          <Link href="/login">
            <Button size="sm" variant="primary">
              <LogIn className="w-3.5 h-3.5 mr-1.5" />
              <span>Sign In</span>
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
