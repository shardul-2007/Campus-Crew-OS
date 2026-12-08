'use client';

import React, { useState } from 'react';
import { Opportunity, OpportunityApplication } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Bookmark, ExternalLink, Plus, Search, Clock, MapPin, CheckCircle2 } from 'lucide-react';

interface Props {
  initialOpportunities: Opportunity[];
  initialApplications: OpportunityApplication[];
  canPublish: boolean;
}

const CATEGORIES = [
  'Internship', 'Full-Time Job', 'Part-Time Job', 'Freelance Project', 'Hackathon',
  'Scholarship', 'Fellowship', 'Campus Ambassador', 'Student Partner',
  'Research Opportunity', 'Open-Source Program', 'Competition', 'Workshop',
  'Certification', 'Entrepreneurship Program',
];

export function OpportunitiesWorkspace({ initialOpportunities, initialApplications, canPublish }: Props) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities);
  const [applications, setApplications] = useState<OpportunityApplication[]>(initialApplications);
  const [category, setCategory] = useState('all');
  const [workMode, setWorkMode] = useState('all');
  const [q, setQ] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState('Remote');
  const [newMode, setNewMode] = useState<'remote' | 'hybrid' | 'onsite'>('remote');
  const [compensation, setCompensation] = useState('');
  const [deadline, setDeadline] = useState('2027-02-15');
  const [officialUrl, setOfficialUrl] = useState('');
  const [eligibility, setEligibility] = useState('All eligible undergraduates');
  const [skillsText, setSkillsText] = useState('');
  const [description, setDescription] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = opportunities.filter((o) => {
    if (category !== 'all' && o.category !== category) return false;
    if (workMode !== 'all' && o.work_mode !== workMode) return false;
    if (q) {
      const s = q.toLowerCase();
      return (
        o.title.toLowerCase().includes(s) ||
        o.organization.toLowerCase().includes(s) ||
        o.required_skills.some((sk) => sk.toLowerCase().includes(s))
      );
    }
    return true;
  });

  const handleTrack = async (opportunityId: string, status: OpportunityApplication['status']) => {
    const r = await fetch('/api/campus/opportunities', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunityId, status }),
    });
    const j = await r.json();
    if (j.success) {
      setApplications((prev) => {
        const idx = prev.findIndex((a) => a.opportunity_id === opportunityId);
        if (idx >= 0) return prev.map((a, i) => (i === idx ? j.data : a));
        return [...prev, j.data];
      });
      notify(`Updated status to ${status}.`);
    } else {
      notify(j.error || 'Sign in to track applications.');
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/campus/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        organization,
        category: newCategory,
        description,
        eligibility,
        required_skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        location,
        work_mode: newMode,
        compensation: compensation || undefined,
        deadline,
        official_url: officialUrl,
      }),
    });
    const j = await r.json();
    if (j.success) {
      setOpportunities((prev) => [j.data, ...prev]);
      setShowCreate(false);
      setTitle('');
      setOrganization('');
      setOfficialUrl('');
      setDescription('');
      notify('Opportunity published!');
    } else {
      notify(j.error || 'Failed to publish');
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
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Opportunity Discovery Engine</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Internships, jobs, scholarships, fellowships, research, and campus programs. Sample entries are clearly labeled.
          </p>
        </div>
        {canPublish && (
          <Button variant="primary" size="sm" onClick={() => setShowCreate(!showCreate)}>
            <Plus className="w-4 h-4 mr-1" /> Publish Opportunity
          </Button>
        )}
      </div>

      {showCreate && (
        <form onSubmit={handlePublish} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-emerald-500">Publish Verified Opportunity</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Opportunity Title" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input required value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Organization" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <select value={newMode} onChange={(e) => setNewMode(e.target.value as any)} className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
            </select>
            <input required type="url" value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} placeholder="Official Application URL (https://...)" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input value={compensation} onChange={(e) => setCompensation(e.target.value)} placeholder="Stipend / Compensation" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Required skills (comma-separated)" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          </div>
          <input value={eligibility} onChange={(e) => setEligibility(e.target.value)} placeholder="Eligibility criteria" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Role / opportunity details..." className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Publish</Button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, organization, or skill..." className="w-full pl-9 pr-3 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs">
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs">
          <option value="all">All Work Modes</option>
          <option value="remote">Remote</option>
          <option value="hybrid">Hybrid</option>
          <option value="onsite">On-site</option>
        </select>
      </div>

      {/* Opportunity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((opp) => {
          const app = applications.find((a) => a.opportunity_id === opp.id);
          return (
            <div key={opp.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                      {opp.category}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {opp.work_mode}
                    </span>
                    {opp.is_sample_data && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-950/60 text-amber-300 border border-amber-800">
                        Sample Data
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Due {opp.deadline}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">{opp.title}</h3>
                <p className="text-xs font-semibold text-emerald-500">{opp.organization}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{opp.description}</p>
                <div className="text-[11px] text-slate-500 flex flex-wrap gap-3">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {opp.location}</span>
                  {opp.compensation && <span>Compensation: <strong>{opp.compensation}</strong></span>}
                </div>
                <p className="text-[11px] text-slate-400">Eligibility: {opp.eligibility}</p>

                <div className="flex flex-wrap gap-1 pt-1">
                  {opp.required_skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-mono">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleTrack(opp.id, 'bookmarked')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border ${
                      app?.status === 'bookmarked'
                        ? 'bg-amber-500/15 border-amber-500 text-amber-400'
                        : 'border-slate-300 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    <Bookmark className="w-3 h-3" /> Save
                  </button>
                  <select
                    value={app?.status || ''}
                    onChange={(e) => e.target.value && handleTrack(opp.id, e.target.value as any)}
                    className="bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2 py-1 text-xs"
                  >
                    <option value="">Track status...</option>
                    <option value="applied">Applied</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interview">Interviewing</option>
                    <option value="offered">Offered</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <a href={opp.official_url} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="primary">
                    Apply <ExternalLink className="w-3 h-3 ml-1" />
                  </Button>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
