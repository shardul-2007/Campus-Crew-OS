'use client';

import React, { useState } from 'react';
import { Institution, Department } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';

interface UserSummary {
  id: string;
  full_name: string;
  email: string;
  role: string;
  institution_name?: string;
}

interface Props {
  initialInstitutions: Institution[];
  initialDepartments: Department[];
  initialUsers: UserSummary[];
  auditCount: number;
}

export function SuperAdminWorkspace({
  initialInstitutions,
  initialDepartments,
  initialUsers,
  auditCount,
}: Props) {
  const [institutions, setInstitutions] = useState(initialInstitutions);
  const [departments] = useState(initialDepartments);
  const [users, setUsers] = useState(initialUsers);
  const [instName, setInstName] = useState('');
  const [instCode, setInstCode] = useState('');
  const [instCity, setInstCity] = useState('');
  const [instState, setInstState] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreateInst = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/campus/institutions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: instName, code: instCode, city: instCity, state: instState }),
    });
    const j = await r.json();
    if (j.success) {
      setInstitutions((prev) => [j.data, ...prev]);
      setInstName('');
      setInstCode('');
      setInstCity('');
      setInstState('');
      notify(`Institution "${j.data.name}" added.`);
    } else {
      notify(j.error || 'Failed to add institution');
    }
  };

  const handleRoleChange = async (userId: string, role: string) => {
    const r = await fetch('/api/campus/institutions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    });
    const j = await r.json();
    if (j.success) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: j.data.role } : u)));
      notify(`Updated role to ${role}`);
    } else {
      notify(j.error || 'Role update failed');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-main)] px-4 py-2.5 rounded-md text-xs font-medium shadow-md">
          {toast}
        </div>
      )}

      <PageHeader
        breadcrumb="Platform Super Admin"
        title="Institution & Role Governance"
        description="Onboard institutions, manage departments, assign roles across 7 tiers, and monitor audit records."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Institutions</p>
          <p className="text-xl font-semibold mt-1 tabular-nums">{institutions.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Departments</p>
          <p className="text-xl font-semibold mt-1 tabular-nums">{departments.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Platform users</p>
          <p className="text-xl font-semibold mt-1 tabular-nums">{users.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Audit events</p>
          <p className="text-xl font-semibold mt-1 tabular-nums">{auditCount}</p>
        </Card>
      </div>

      <Card className="p-5">
        <form onSubmit={handleCreateInst} className="space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-[var(--text-main)]">Onboard institution</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input required value={instName} onChange={(e) => setInstName(e.target.value)} placeholder="Institution name" className="ui-input" />
            <input required value={instCode} onChange={(e) => setInstCode(e.target.value)} placeholder="Code (e.g. MIT-01)" className="ui-input font-mono" />
            <input required value={instCity} onChange={(e) => setInstCity(e.target.value)} placeholder="City" className="ui-input" />
            <div className="flex gap-2">
              <input required value={instState} onChange={(e) => setInstState(e.target.value)} placeholder="State" className="ui-input flex-1" />
              <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /></Button>
            </div>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader><CardTitle>User role management</CardTitle></CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-page)] border-b border-[var(--border)] text-[var(--text-secondary)]">
              <tr>
                <th className="py-2.5 px-4 font-medium">Name</th>
                <th className="py-2.5 px-4 font-medium">Email</th>
                <th className="py-2.5 px-4 font-medium">Institution</th>
                <th className="py-2.5 px-4 font-medium">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {users.slice(0, 15).map((u) => (
                <tr key={u.id} className="hover:bg-[var(--bg-page)]">
                  <td className="py-2.5 px-4 font-medium text-[var(--text-main)]">{u.full_name}</td>
                  <td className="py-2.5 px-4 font-mono text-[var(--text-secondary)]">{u.email}</td>
                  <td className="py-2.5 px-4 text-[var(--text-secondary)]">{u.institution_name || '—'}</td>
                  <td className="py-2.5 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="h-8 px-2 rounded-md bg-[var(--bg-surface)] border border-[var(--border)] font-mono text-xs"
                    >
                      <option value="student">student</option>
                      <option value="faculty">faculty</option>
                      <option value="club_admin">club_admin</option>
                      <option value="event_organizer">event_organizer</option>
                      <option value="placement_cell">placement_cell</option>
                      <option value="college_admin">college_admin</option>
                      <option value="super_admin">super_admin</option>
                      <option value="crew_member">crew_member (legacy)</option>
                      <option value="analyst">analyst (legacy)</option>
                      <option value="admin">admin (legacy)</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
