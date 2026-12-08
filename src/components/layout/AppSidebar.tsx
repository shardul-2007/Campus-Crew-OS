'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Profile } from '@/types/database';
import { loginDemoPersona, logoutUser } from '@/lib/actions/auth';
import { normalizeRole } from '@/lib/permissions/roles';
import {
  LayoutDashboard,
  Compass,
  Activity,
  CalendarDays,
  Code2,
  Users2,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Award,
  UserCheck,
  Bell,
  Settings,
  Sparkles,
  Building2,
  BarChart3,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  TrendingUp,
} from 'lucide-react';

interface Props {
  currentUser: Profile | null;
}

export function AppSidebar({ currentUser }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  const role = normalizeRole(currentUser?.role);

  const mainNav = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Discover', href: '/discover', icon: Compass },
    { label: 'Activities', href: '/activities', icon: Activity },
    { label: 'Events', href: '/events', icon: CalendarDays },
    { label: 'Hackathons', href: '/hackathons', icon: Code2 },
    { label: 'Communities', href: '/communities', icon: Users2 },
    { label: 'Opportunities', href: '/opportunities', icon: Briefcase },
    { label: 'Projects', href: '/projects', icon: FolderGit2 },
    { label: 'Academics', href: '/academics', icon: GraduationCap },
    { label: 'Career', href: '/career', icon: TrendingUp },
    { label: 'Achievements', href: '/certificates', icon: Award },
    {
      label: 'My Profile',
      href: currentUser ? `/portfolio/${currentUser.handle || currentUser.crew_code}` : '/login',
      icon: UserCheck,
    },
    { label: 'Notifications', href: '/notifications', icon: Bell },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  const roleWorkspaces = [
    ...(role === 'faculty' || role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'Faculty Verification', href: '/faculty', icon: ShieldCheck }]
      : []),
    ...(role === 'club_admin' || role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'Club Management', href: '/communities?view=manage', icon: Users2 }]
      : []),
    ...(role === 'event_organizer' || role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'Organizer Studio', href: '/events/new', icon: CalendarDays }]
      : []),
    ...(role === 'placement_cell' || role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'Placement Cell', href: '/career?view=officer', icon: Briefcase }]
      : []),
    ...(role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'College Analytics', href: '/admin/analytics', icon: BarChart3 }]
      : []),
    ...(role === 'super_admin'
      ? [{ label: 'Platform Super Admin', href: '/super-admin', icon: Building2 }]
      : []),
  ];

  const handlePersonaSwitch = async (email: string) => {
    setSwitching(true);
    try {
      await loginDemoPersona(email);
      router.refresh();
    } finally {
      setSwitching(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.push('/login');
    router.refresh();
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-3.5 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-black text-black text-sm">
            CC
          </div>
          <span className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">Campus Crew OS</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <aside
        className={`${
          mobileOpen ? 'fixed inset-0 z-40 block' : 'hidden'
        } md:block w-full md:w-64 shrink-0 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-y-auto h-screen md:sticky md:top-0`}
      >
        <div className="p-4 space-y-5">
          {/* Logo */}
          <div className="hidden md:flex items-center justify-between px-2 py-1">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-black text-sm shadow-sm">
                CC
              </div>
              <div>
                <span className="font-extrabold text-sm text-slate-900 dark:text-white block leading-tight">
                  Campus Crew OS
                </span>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                  Student & Campus OS
                </span>
              </div>
            </Link>
          </div>

          {/* Main 14-item Navigation */}
          <nav className="space-y-0.5">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href.split('?')[0]));
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/assistant"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                pathname === '/assistant'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>AI Campus Assistant</span>
            </Link>
          </nav>

          {/* Role-Specific Workspaces */}
          {roleWorkspaces.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Role Workspaces
              </div>
              {roleWorkspaces.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900"
                  >
                    <Icon className="w-4 h-4 shrink-0 text-cyan-500" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* User Footer + Sample Role Switcher */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/50 dark:bg-slate-950">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Sample Role Switcher
            </label>
            <select
              disabled={switching}
              value={currentUser?.email || ''}
              onChange={(e) => e.target.value && handlePersonaSwitch(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="" disabled>Select sample persona...</option>
              <option value="crew@example.com">Student (Shardul Parihar)</option>
              <option value="faculty@example.com">Faculty Mentor (Dr. Meera)</option>
              <option value="club@example.com">Club Admin (Rohan Kapoor)</option>
              <option value="organizer@example.com">Event Organizer (Tanya Verma)</option>
              <option value="placement@example.com">Placement Cell (Vikram Desai)</option>
              <option value="analyst@example.com">College Admin (Priya Nair)</option>
              <option value="admin@example.com">Platform Super Admin (Aditya)</option>
            </select>
          </div>

          {currentUser && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{currentUser.full_name}</p>
                <p className="text-[10px] text-slate-500 truncate">{currentUser.institution_name || currentUser.college_name}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
