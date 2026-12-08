'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { requestPasswordReset, resetPasswordWithToken } from '@/lib/actions/auth';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await requestPasswordReset(email);
      if (res.success) {
        setInfo(res.message || 'Reset requested.');
        if (res.devResetToken) setToken(res.devResetToken);
        setStep('reset');
      } else {
        setError(res.error || 'Failed to request reset');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await resetPasswordWithToken(token, newPassword);
      if (res.success) {
        setStep('done');
        setTimeout(() => router.push('/login'), 1500);
      } else {
        setError(res.error || 'Reset failed');
      }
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
          <p className="text-xs text-[var(--text-secondary)]">Reset your account password</p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-6 shadow-sm space-y-4">
          {error && (
            <div className="p-3 rounded-md bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {info && (
            <div className="p-3 rounded-md bg-[var(--success-bg)] border border-[var(--success-border)] text-[var(--success)] text-xs">
              {info}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-main)] mb-1">Account email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" className="ui-input" />
              </div>
              <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
                Request reset token
              </Button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-main)] mb-1">Reset token</label>
                <input type="text" required value={token} onChange={(e) => setToken(e.target.value)} className="ui-input font-mono text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-main)] mb-1">New password (min 8 characters)</label>
                <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="ui-input" />
              </div>
              <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
                Update password
              </Button>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center py-4 space-y-2">
              <CheckCircle2 className="w-7 h-7 text-[var(--success)] mx-auto" />
              <p className="text-sm font-medium text-[var(--text-main)]">Password updated. Redirecting to sign in...</p>
            </div>
          )}

          <p className="text-center text-xs text-[var(--text-secondary)]">
            <Link href="/login" className="text-[var(--accent)] hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
