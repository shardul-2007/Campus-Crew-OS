'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginUser, loginDemoPersona } from '@/lib/actions/auth';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';

const SAMPLE_PERSONAS = [
  { label: 'Student', email: 'crew@example.com', dest: '/dashboard', accent: 'text-emerald-400 border-emerald-800/70' },
  { label: 'Faculty Mentor', email: 'faculty@example.com', dest: '/faculty', accent: 'text-cyan-400 border-cyan-800/70' },
  { label: 'Club Admin', email: 'club@example.com', dest: '/communities', accent: 'text-indigo-400 border-indigo-800/70' },
  { label: 'Organizer', email: 'organizer@example.com', dest: '/events', accent: 'text-amber-400 border-amber-800/70' },
  { label: 'Placement Cell', email: 'placement@example.com', dest: '/career', accent: 'text-purple-400 border-purple-800/70' },
  { label: 'College Admin', email: 'analyst@example.com', dest: '/admin/analytics', accent: 'text-sky-400 border-sky-800/70' },
  { label: 'Super Admin', email: 'admin@example.com', dest: '/super-admin', accent: 'text-rose-400 border-rose-800/70' },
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
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-3 group">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-black text-base shadow-lg shadow-emerald-500/20">
            CC
          </div>
          <span className="font-black text-2xl text-white tracking-tight">Campus Crew OS</span>
        </Link>
        <p className="text-xs text-slate-400">One Campus. Every Opportunity. One Connected Ecosystem.</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg px-4">
        <div className="bg-slate-900/90 border border-slate-800 py-8 px-6 shadow-2xl rounded-2xl sm:px-8">
          <h1 className="text-lg font-bold text-white mb-1">Sign in to Campus Crew OS</h1>
          <p className="text-xs text-slate-400 mb-5">
            Secured with scrypt password verification and HMAC-signed httpOnly sessions.
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-950/70 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Institutional / Personal Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-300">Password</label>
                <Link href="/forgot-password" className="text-xs text-emerald-400 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full" disabled={loading}>
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </form>

          {/* Sample Evaluation Accounts */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            <div className="flex items-center gap-1.5 mb-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                Sample Role Personas (Password: DemoPass123!)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SAMPLE_PERSONAS.map((p) => (
                <button
                  key={p.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickLogin(p.email, p.dest)}
                  className={`p-2 bg-slate-950 hover:bg-slate-800/80 border ${p.accent} rounded-lg text-left transition-all`}
                >
                  <span className={`text-xs font-bold block ${p.accent.split(' ')[0]}`}>{p.label}</span>
                  <span className="text-[10px] text-slate-400 font-mono truncate block">{p.email}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-400">
            New student or institution member?{' '}
            <Link href="/signup" className="text-emerald-400 font-semibold hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
