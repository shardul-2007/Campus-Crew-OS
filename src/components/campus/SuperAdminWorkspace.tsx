'use client';

import React, { useState } from 'react';
import { Institution, Department } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Building2, Plus, Users, Shield } from 'lucide-react';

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
  const [departments, setDepartments] = useState(initialDepartments);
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
      notify(`Institution "${j.data.name}" onboarded!`);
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
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-950 border border-emerald-500 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-2xl">
          {toast}
        </div>
      )}

      <div>
        <span className="text-[11px] font-mono font-bold uppercase text-rose-400">Platform Super Admin Console</span>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Multi-Institution &amp; RBAC Governance</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Onboard colleges, manage institutional departments, assign roles across 7 tiers, and monitor platform audit logs.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-400">Institutions</span>
          <div className="text-2xl font-black font-mono mt-1">{institutions.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-slate-400">Departments</span>
          <div className="text-2xl font-black font-mono mt-1">{departments.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-emerald-500">Platform Users</span>
          <div className="text-2xl font-black font-mono text-emerald-500 mt-1">{users.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-bold uppercase text-cyan-500">Audit Events</span>
          <div className="text-2xl font-black font-mono text-cyan-500 mt-1">{auditCount}</div>
        </div>
      </div>

      <form onSubmit={handleCreateInst} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
        <h2 className="font-bold flex items-center gap-1.5"><Building2 className="w-4 h-4 text-emerald-500" /> Onboard New Institution</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input required value={instName} onChange={(e) => setInstName(e.target.value)} placeholder="Institution Name" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          <input required value={instCode} onChange={(e) => setInstCode(e.target.value)} placeholder="Code (e.g. MIT-01)" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 font-mono" />
          <input required value={instCity} onChange={(e) => setInstCity(e.target.value)} placeholder="City" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          <div className="flex gap-2">
            <input required value={instState} onChange={(e) => setInstState(e.target.value)} placeholder="State" className="flex-1 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /></Button>
          </div>
        </div>
      </form>

      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-1.5"><Shield className="w-4 h-4 text-rose-400" /> User Role Management</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Institution</th>
                <th className="py-2">Assigned Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.slice(0, 15).map((u) => (
                <tr key={u.id}>
                  <td className="py-2 pr-3 font-semibold">{u.full_name}</td>
                  <td className="py-2 pr-3 font-mono text-slate-400">{u.email}</td>
                  <td className="py-2 pr-3 text-slate-500">{u.institution_name || '—'}</td>
                  <td className="py-2">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 font-mono text-[11px]"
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
        </div>
      </div>
    </div>
  );
}
