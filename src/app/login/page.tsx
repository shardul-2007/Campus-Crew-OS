'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginUser, loginDemoPersona } from '@/lib/actions/auth';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowRight } from 'lucide-react';

const SAMPLE_PERSONAS = [
  { label: 'Student', email: 'crew@example.com', dest: '/dashboard' },
  { label: 'Faculty Mentor', email: 'faculty@example.com', dest: '/faculty' },
  { label: 'Club Admin', email: 'club@example.com', dest: '/communities' },
  { label: 'Event Organizer', email: 'organizer@example.com', dest: '/events' },
  { label: 'Placement Cell', email: 'placement@example.com', dest: '/career' },
  { label: 'College Admin', email: 'analyst@example.com', dest: '/admin/analytics' },
  { label: 'Super Admin', email: 'admin@example.com', dest: '/super-admin' },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await loginUser(email, password);
      if (res.success) {
        const role = res.profile?.role;
        if (role === 'super_admin' || role === 'admin') router.push('/super-admin');
        else if (role === 'college_admin' || role === 'analyst') router.push('/admin/analytics');
        else if (role === 'faculty') router.push('/faculty');
        else if (role === 'placement_cell') router.push('/career');
        else router.push('/dashboard');
        router.refresh();
      } else {
        setError(res.error || 'Invalid credentials');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, destination: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await loginDemoPersona(demoEmail);
      if (res.success) {
        router.push(destination);
        router.refresh();
      } else {
        setError(res.error || 'Sample sign-in failed');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] flex flex-col justify-center py-12 px-4">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-1">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-[var(--primary)] flex items-center justify-center font-semibold text-[var(--primary-fg)] text-xs">
              CC
            </div>
            <span className="font-semibold text-lg text-[var(--text-main)]">Campus Crew OS</span>
          </Link>
          <p className="text-xs text-[var(--text-secondary)]">Sign in to your institutional workspace</p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-6 shadow-sm space-y-5">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-md bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-[var(--text-main)] mb-1">Email address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="ui-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-password" className="block text-xs font-medium text-[var(--text-main)]">Password</label>
                <Link href="/forgot-password" className="text-xs text-[var(--accent)] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="ui-input"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
              <span>Sign in</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </form>

          <div className="pt-4 border-t border-[var(--border)]">
            <p className="text-[11px] font-medium text-[var(--text-secondary)] mb-2">
              Sample evaluation roles (password: <code className="font-mono">DemoPass123!</code>)
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {SAMPLE_PERSONAS.map((p) => (
                <button
                  key={p.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickLogin(p.email, p.dest)}
                  className="px-2.5 py-2 bg-[var(--bg-page)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] rounded-md text-left transition-colors"
                >
                  <span className="text-xs font-medium text-[var(--text-main)] block">{p.label}</span>
                  <span className="text-[11px] text-[var(--text-secondary)] font-mono truncate block">{p.email}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-[var(--text-secondary)]">
            New to Campus Crew OS?{' '}
            <Link href="/signup" className="text-[var(--accent)] font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
