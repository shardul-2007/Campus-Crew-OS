'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Briefcase, Plus, CheckCircle2, ShieldAlert, BookOpen } from 'lucide-react';

interface DriveItem {
  id: string;
  company_name: string;
  industry: string;
  role_title: string;
  package_lpa?: string;
  min_cgpa: number;
  allowed_branches: string[];
  drive_date: string;
  deadline: string;
  status: string;
  is_sample_data: boolean;
  applicant_count: number;
  my_application: { stage: string; applied_at: string } | null;
  applicants: { user_id: string; user_name: string; stage: string; applied_at: string }[];
}

interface Props {
  initialDrives: DriveItem[];
  studentCgpa?: number;
  isPlacementOfficer: boolean;
}

export function CareerWorkspace({ initialDrives, studentCgpa, isPlacementOfficer }: Props) {
  const [drives, setDrives] = useState<DriveItem[]>(initialDrives);
  const [showCreate, setShowCreate] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [industry, setIndustry] = useState('Software & Cloud');
  const [packageLpa, setPackageLpa] = useState('');
  const [minCgpa, setMinCgpa] = useState(7.0);
  const [driveDate, setDriveDate] = useState('2027-02-20');
  const [prepChecklist, setPrepChecklist] = useState<Record<string, boolean>>({
    dsa: true,
    sysdesign: false,
    resume: true,
    mock: false,
  });
  const [toast, setToast] = useState<string | null>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const handleApply = async (driveId: string) => {
    const r = await fetch('/api/campus/career', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ driveId }),
    });
    const j = await r.json();
    if (j.success) {
      setDrives((prev) =>
        prev.map((d) =>
          d.id === driveId
            ? { ...d, applicant_count: d.applicant_count + 1, my_application: { stage: 'applied', applied_at: new Date().toISOString() } }
            : d
        )
      );
      notify('Application submitted to Placement Cell!');
    }
  };

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/campus/career', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        company_name: companyName,
        industry,
        role_title: roleTitle,
        package_lpa: packageLpa,
        min_cgpa: minCgpa,
        drive_date: driveDate,
      }),
    });
    const j = await r.json();
    if (j.success) {
      setDrives((prev) => [{ ...j.data, applicant_count: 0, my_application: null }, ...prev]);
      setShowCreate(false);
      setCompanyName('');
      setRoleTitle('');
      notify('Placement drive created!');
    } else {
      notify(j.error || 'Failed to create drive');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-950 border border-emerald-500 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-2xl">
          {toast}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Placement &amp; Career Development</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track campus recruitment drives, eligibility checks, and interview preparation. Private student records remain restricted to authorized placement officers.
          </p>
        </div>
        {isPlacementOfficer && (
          <Button variant="primary" size="sm" onClick={() => setShowCreate(!showCreate)}>
            <Plus className="w-4 h-4 mr-1" /> Post Recruitment Drive
          </Button>
        )}
      </div>

      {showCreate && (
        <form onSubmit={handleCreateDrive} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
          <h2 className="font-bold text-emerald-500">Create Institutional Placement Drive</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company Name" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input required value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Role Title" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input value={packageLpa} onChange={(e) => setPackageLpa(e.target.value)} placeholder="Compensation / Stipend" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input type="number" step="0.1" value={minCgpa} onChange={(e) => setMinCgpa(Number(e.target.value))} placeholder="Min CGPA" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input type="date" value={driveDate} onChange={(e) => setDriveDate(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Publish Drive</Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {drives.map((d) => {
            const eligible = studentCgpa === undefined || studentCgpa >= d.min_cgpa;
            return (
              <div key={d.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-emerald-500" />
                      <span className="font-bold text-slate-900 dark:text-white text-base">{d.company_name}</span>
                      {d.is_sample_data && (
                        <span className="text-[10px] font-mono bg-amber-950/60 text-amber-300 px-2 py-0.5 rounded">Sample Drive</span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-emerald-500 mt-0.5">{d.role_title}</p>
                    <p className="text-xs text-slate-500">{d.industry} • Drive Date: {d.drive_date}</p>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    Min CGPA: {d.min_cgpa}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-3">
                    {eligible ? (
                      <span className="text-emerald-500 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                      </span>
                    ) : (
                      <span className="text-amber-500 font-semibold flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5" /> Below CGPA threshold
                      </span>
                    )}
                    <span className="text-slate-400">Applicants: {d.applicant_count}</span>
                  </div>

                  {d.my_application ? (
                    <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold uppercase text-[10px]">
                      Status: {d.my_application.stage}
                    </span>
                  ) : (
                    <Button size="sm" variant="primary" disabled={!eligible} onClick={() => handleApply(d.id)}>
                      Apply via Placement Cell
                    </Button>
                  )}
                </div>

                {isPlacementOfficer && d.applicants.length > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs space-y-1">
                    <div className="font-bold text-slate-400 uppercase text-[10px]">Placement Officer Applicant Roster</div>
                    {d.applicants.map((a) => (
                      <div key={a.user_id} className="flex justify-between bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded">
                        <span>{a.user_name}</span>
                        <span className="font-mono text-emerald-500 uppercase">{a.stage}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Career Readiness & Interview Prep Tracker */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 h-fit">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-500" /> Placement Readiness Checklist
          </h2>
          <div className="space-y-2 text-xs">
            {[
              { id: 'dsa', label: 'Data Structures & Algorithms Practice Plan' },
              { id: 'sysdesign', label: 'System Design & Database Scalability Notes' },
              { id: 'resume', label: 'Verified Portfolio & Resume Export Ready' },
              { id: 'mock', label: 'Mock Interview & Aptitude Review Completed' },
            ].map((item) => (
              <label key={item.id} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!prepChecklist[item.id]}
                  onChange={() => setPrepChecklist({ ...prepChecklist, [item.id]: !prepChecklist[item.id] })}
                  className="accent-emerald-500"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
