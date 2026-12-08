'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Profile } from '@/types/database';
import { loginDemoPersona } from '@/lib/actions/auth';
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

  const navGroups = [
    {
      label: 'Core',
      items: [
        { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Discover', href: '/discover', icon: Compass },
        { label: 'Academics', href: '/academics', icon: GraduationCap },
        { label: 'Activities', href: '/activities', icon: Activity },
      ],
    },
    {
      label: 'Campus Life',
      items: [
        { label: 'Events', href: '/events', icon: CalendarDays },
        { label: 'Hackathons', href: '/hackathons', icon: Code2 },
        { label: 'Communities', href: '/communities', icon: Users2 },
        { label: 'Projects', href: '/projects', icon: FolderGit2 },
      ],
    },
    {
      label: 'Career & Profile',
      items: [
        { label: 'Opportunities', href: '/opportunities', icon: Briefcase },
        { label: 'Career', href: '/career', icon: TrendingUp },
        { label: 'Achievements', href: '/certificates', icon: Award },
        {
          label: 'My Profile',
          href: currentUser ? `/portfolio/${currentUser.handle || currentUser.crew_code}` : '/login',
          icon: UserCheck,
        },
      ],
    },
    {
      label: 'Tools & System',
      items: [
        { label: 'Assistant', href: '/assistant', icon: Sparkles },
        { label: 'Notifications', href: '/notifications', icon: Bell },
        { label: 'Settings', href: '/settings', icon: Settings },
      ],
    },
  ];

  const roleWorkspaces = [
    ...(role === 'faculty' || role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'Faculty Review', href: '/faculty', icon: ShieldCheck }]
      : []),
    ...(role === 'club_admin' || role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'Club Admin', href: '/communities?view=manage', icon: Users2 }]
      : []),
    ...(role === 'event_organizer' || role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'Create Event', href: '/events/new', icon: CalendarDays }]
      : []),
    ...(role === 'placement_cell' || role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'Placement Cell', href: '/career?view=officer', icon: Briefcase }]
      : []),
    ...(role === 'college_admin' || role === 'super_admin'
      ? [{ label: 'College Analytics', href: '/admin/analytics', icon: BarChart3 }]
      : []),
    ...(role === 'super_admin'
      ? [{ label: 'Super Admin', href: '/super-admin', icon: Building2 }]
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

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="md:hidden flex items-center justify-between px-4 h-14 bg-[var(--bg-surface)] border-b border-[var(--border)] sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[var(--primary)] flex items-center justify-center font-semibold text-[var(--primary-fg)] text-xs">
            CC
          </div>
          <span className="font-semibold text-[var(--text-main)] text-sm">Campus Crew OS</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-main)] bg-[var(--bg-page)] rounded-md border border-[var(--border)]"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Fixed-Width Clean Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'fixed inset-0 z-40 block' : 'hidden'
        } md:block w-full md:w-60 shrink-0 bg-[var(--bg-surface)] border-r border-[var(--border)] flex flex-col justify-between overflow-y-auto h-screen md:sticky md:top-0`}
      >
        <div className="p-3 space-y-5">
          {/* Brand */}
          <div className="hidden md:flex items-center gap-2.5 px-2.5 py-1.5">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-[var(--primary)] flex items-center justify-center font-semibold text-[var(--primary-fg)] text-xs">
                CC
              </div>
              <div>
                <span className="font-semibold text-sm text-[var(--text-main)] block leading-tight">
                  Campus Crew OS
                </span>
                <span className="text-[11px] text-[var(--text-secondary)]">Campus Platform</span>
              </div>
            </Link>
          </div>

          {/* Grouped Navigation */}
          <nav className="space-y-4">
            {navGroups.map((group) => (
              <div key={group.label} className="space-y-0.5">
                <div className="px-2.5 pb-1 text-[11px] font-medium text-[var(--text-muted)]">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const baseHref = item.href.split('?')[0];
                  const isActive =
                    pathname === baseHref ||
                    (baseHref !== '/dashboard' && pathname.startsWith(`${baseHref}/`));
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                        isActive
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-main)] font-medium'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-page)]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[var(--accent)]' : ''}`} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}

            {roleWorkspaces.length > 0 && (
              <div className="space-y-0.5 pt-2 border-t border-[var(--border)]">
                <div className="px-2.5 pb-1 text-[11px] font-medium text-[var(--text-muted)]">
                  Role Workspace
                </div>
                {roleWorkspaces.map((item) => {
                  const Icon = item.icon;
                  const baseHref = item.href.split('?')[0];
                  const isActive = pathname === baseHref || pathname.startsWith(`${baseHref}/`);
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                        isActive
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-main)] font-medium'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-page)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </nav>
        </div>

        {/* Sample Persona Switcher Footer */}
        <div className="p-3 border-t border-[var(--border)] bg-[var(--bg-page)]/60">
          <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
            Workspace Persona
          </label>
          <select
            disabled={switching}
            value={currentUser?.email || ''}
            onChange={(e) => e.target.value && handlePersonaSwitch(e.target.value)}
            className="w-full h-8 bg-[var(--bg-surface)] border border-[var(--border)] rounded-md px-2 text-xs text-[var(--text-main)]"
          >
            <option value="" disabled>Select sample persona...</option>
            <option value="crew@example.com">Student — Shardul Parihar</option>
            <option value="faculty@example.com">Faculty — Dr. Meera</option>
            <option value="club@example.com">Club Admin — Rohan Kapoor</option>
            <option value="organizer@example.com">Organizer — Tanya Verma</option>
            <option value="placement@example.com">Placement — Vikram Desai</option>
            <option value="analyst@example.com">College Admin — Priya Nair</option>
            <option value="admin@example.com">Super Admin — Aditya Verma</option>
          </select>
        </div>
      </aside>
    </>
  );
}
