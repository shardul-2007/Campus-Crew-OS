'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';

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
      notify('Application submitted to Placement Cell.');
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
      notify('Placement drive created.');
    } else {
      notify(j.error || 'Failed to create drive');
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
        title="Career & Placements"
        description="Track institutional recruitment drives, eligibility checks, and interview preparation. Private student data stays restricted to placement officers."
        actions={
          isPlacementOfficer && (
            <Button variant="primary" size="sm" onClick={() => setShowCreate(!showCreate)}>
              <Plus className="w-3.5 h-3.5" /> Post drive
            </Button>
          )
        }
      />

      {showCreate && (
        <Card className="p-5">
          <form onSubmit={handleCreateDrive} className="space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Create placement drive</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name" className="ui-input" />
              <input required value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Role title" className="ui-input" />
              <input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" className="ui-input" />
              <input value={packageLpa} onChange={(e) => setPackageLpa(e.target.value)} placeholder="Package / stipend" className="ui-input" />
              <input type="number" step="0.1" value={minCgpa} onChange={(e) => setMinCgpa(Number(e.target.value))} placeholder="Minimum CGPA" className="ui-input" />
              <input type="date" value={driveDate} onChange={(e) => setDriveDate(e.target.value)} className="ui-input" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm">Publish drive</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {drives.map((d) => {
            const eligible = studentCgpa === undefined || studentCgpa >= d.min_cgpa;
            return (
              <Card key={d.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-main)]">{d.company_name}</h3>
                      {d.is_sample_data && <Badge variant="warning" size="sm">Sample</Badge>}
                    </div>
                    <p className="text-sm font-medium text-[var(--accent)] mt-0.5">{d.role_title}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{d.industry} · Drive date: {d.drive_date}</p>
                  </div>
                  <Badge variant="outline" size="sm">Min CGPA {d.min_cgpa}</Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border)] text-xs">
                  <div className="flex items-center gap-3">
                    <Badge variant={eligible ? 'success' : 'warning'} size="sm">
                      {eligible ? 'Eligible' : 'Below CGPA threshold'}
                    </Badge>
                    <span className="text-[var(--text-secondary)]">{d.applicant_count} applicants</span>
                  </div>

                  {d.my_application ? (
                    <Badge variant="info" size="sm">Status: {d.my_application.stage}</Badge>
                  ) : (
                    <Button size="sm" variant="primary" disabled={!eligible} onClick={() => handleApply(d.id)}>
                      Apply via placement cell
                    </Button>
                  )}
                </div>

                {isPlacementOfficer && d.applicants.length > 0 && (
                  <div className="pt-3 border-t border-[var(--border)] space-y-1.5 text-xs">
                    <p className="text-[11px] font-medium text-[var(--text-secondary)]">Placement Officer Applicant Roster</p>
                    {d.applicants.map((a) => (
                      <div key={a.user_id} className="flex justify-between px-3 py-1.5 rounded bg-[var(--bg-page)] border border-[var(--border)]">
                        <span className="text-[var(--text-main)]">{a.user_name}</span>
                        <Badge variant="default" size="sm">{a.stage}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <Card className="h-fit">
          <CardHeader><CardTitle>Readiness checklist</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {[
              { id: 'dsa', label: 'Data structures & algorithms practice' },
              { id: 'sysdesign', label: 'System design & database notes' },
              { id: 'resume', label: 'Verified portfolio & resume export' },
              { id: 'mock', label: 'Mock interview & aptitude prep' },
            ].map((item) => (
              <label
                key={item.id}
                className="flex items-center gap-2.5 p-2.5 rounded-md bg-[var(--bg-page)] border border-[var(--border)] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={!!prepChecklist[item.id]}
                  onChange={() => setPrepChecklist({ ...prepChecklist, [item.id]: !prepChecklist[item.id] })}
                  className="accent-[var(--primary)]"
                />
                <span className="text-[var(--text-main)]">{item.label}</span>
              </label>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
