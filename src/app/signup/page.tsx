'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/lib/actions/auth';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'faculty' | 'club_admin' | 'event_organizer' | 'placement_cell'>('student');
  const [institutionId, setInstitutionId] = useState('col-2');
  const [course, setCourse] = useState('B.Tech Computer Engineering');
  const [graduationYear, setGraduationYear] = useState(2028);
  const [institutions, setInstitutions] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/campus/institutions')
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data?.institutions)) {
          setInstitutions(res.data.institutions);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await registerUser({
        fullName,
        email,
        password,
        role,
        institutionId,
        course,
        graduationYear: Number(graduationYear),
      });
      if (res.success) {
        router.push('/dashboard');
        router.refresh();
      } else {
        setError(res.error || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.message || 'Registration error');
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
          <p className="text-xs text-[var(--text-secondary)]">Create your student, faculty, or organizer account</p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-6 shadow-sm space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-md bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="signup-name" className="block text-xs font-medium text-[var(--text-main)] mb-1">Full name</label>
              <input id="signup-name" type="text" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Ananya Deshmukh" className="ui-input" />
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-medium text-[var(--text-main)] mb-1">Email address</label>
              <input id="signup-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" className="ui-input" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="signup-role" className="block text-xs font-medium text-[var(--text-main)] mb-1">Role</label>
                <select id="signup-role" value={role} onChange={(e) => setRole(e.target.value as 'student' | 'faculty' | 'club_admin' | 'event_organizer' | 'placement_cell')} className="ui-input">
                  <option value="student">Student</option>
                  <option value="faculty">Faculty / Mentor</option>
                  <option value="club_admin">Club Admin</option>
                  <option value="event_organizer">Event Organizer</option>
                  <option value="placement_cell">Placement Cell</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-main)] mb-1">Graduation year</label>
                <input type="number" min={2022} max={2035} value={graduationYear} onChange={(e) => setGraduationYear(Number(e.target.value))} className="ui-input" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-main)] mb-1">Institution</label>
              <select value={institutionId} onChange={(e) => setInstitutionId(e.target.value)} className="ui-input">
                {institutions.length > 0 ? (
                  institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>{inst.name}</option>
                  ))
                ) : (
                  <option value="col-2">College of Engineering, Pune (COEP)</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-main)] mb-1">Department / Program</label>
              <input type="text" value={course} onChange={(e) => setCourse(e.target.value)} className="ui-input" />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-xs font-medium text-[var(--text-main)] mb-1">Password (min 8 characters)</label>
              <input id="signup-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="ui-input" />
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
              Create account
            </Button>
          </form>

          <p className="text-center text-xs text-[var(--text-secondary)]">
            Already have an account?{' '}
            <Link href="/login" className="text-[var(--accent)] font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
