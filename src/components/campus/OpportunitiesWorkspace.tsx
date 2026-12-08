'use client';

import React, { useState } from 'react';
import { Opportunity, OpportunityApplication } from '@/types/campus';
import type { OpportunityRecommendation } from '@/lib/intelligence/engine';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Bookmark, ExternalLink, Plus, Search, Clock, MapPin } from 'lucide-react';

interface Props {
  initialOpportunities: Opportunity[];
  initialApplications: OpportunityApplication[];
  recommendations?: Record<string, OpportunityRecommendation>;
  canPublish: boolean;
}

const CATEGORIES = [
  'Internship', 'Full-Time Job', 'Part-Time Job', 'Freelance Project', 'Hackathon',
  'Scholarship', 'Fellowship', 'Campus Ambassador', 'Student Partner',
  'Research Opportunity', 'Open-Source Program', 'Competition', 'Workshop',
  'Certification', 'Entrepreneurship Program',
];

export function OpportunitiesWorkspace({
  initialOpportunities,
  initialApplications,
  recommendations = {},
  canPublish,
}: Props) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities);
  const [applications, setApplications] = useState<OpportunityApplication[]>(initialApplications);
  const [category, setCategory] = useState('all');
  const [workMode, setWorkMode] = useState('all');
  const [sortBy, setSortBy] = useState<'recommended' | 'latest'>(
    Object.keys(recommendations).length > 0 ? 'recommended' : 'latest'
  );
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

  const filtered = opportunities
    .filter((o) => {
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
    })
    .sort((a, b) => {
      if (sortBy === 'recommended') {
        return (recommendations[b.id]?.matchScore || 0) - (recommendations[a.id]?.matchScore || 0);
      }
      return new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime();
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
      notify('Opportunity published.');
    } else {
      notify(j.error || 'Failed to publish');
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
        title="Opportunities"
        description="Discover internships, jobs, scholarships, fellowships, and research openings. Sample entries are clearly marked."
        actions={
          canPublish && (
            <Button variant="primary" size="sm" onClick={() => setShowCreate(!showCreate)}>
              <Plus className="w-3.5 h-3.5" /> Publish opportunity
            </Button>
          )
        }
      />

      {showCreate && (
        <Card className="p-5">
          <form onSubmit={handlePublish} className="space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Publish opportunity</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="ui-input" />
              <input required value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Organization" className="ui-input" />
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="ui-input">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="ui-input" />
              <select value={newMode} onChange={(e) => setNewMode(e.target.value as any)} className="ui-input">
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
              </select>
              <input required type="url" value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} placeholder="Official URL (https://...)" className="ui-input" />
              <input value={compensation} onChange={(e) => setCompensation(e.target.value)} placeholder="Stipend / Compensation" className="ui-input" />
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="ui-input" />
              <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Required skills (comma-separated)" className="ui-input" />
            </div>
            <input value={eligibility} onChange={(e) => setEligibility(e.target.value)} placeholder="Eligibility criteria" className="ui-input" />
            <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." className="ui-textarea" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm">Publish</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-3 flex flex-col md:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-2.5" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, organization, or skill..." className="ui-input pl-8 text-xs" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="ui-input md:w-48 text-xs">
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="ui-input md:w-36 text-xs">
          <option value="all">All work modes</option>
          <option value="remote">Remote</option>
          <option value="hybrid">Hybrid</option>
          <option value="onsite">On-site</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'recommended' | 'latest')} className="ui-input md:w-40 text-xs">
          <option value="recommended">Best Match</option>
          <option value="latest">Latest Posted</option>
        </select>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((opp) => {
          const app = applications.find((a) => a.opportunity_id === opp.id);
          const rec = recommendations[opp.id];
          return (
            <Card key={opp.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="outline" size="sm">{opp.category}</Badge>
                    <Badge variant="default" size="sm">{opp.work_mode}</Badge>
                    {rec && (
                      <Badge
                        variant={
                          rec.eligibilityStatus === 'ineligible'
                            ? 'danger'
                            : rec.matchScore >= 70
                            ? 'success'
                            : 'info'
                        }
                        size="sm"
                      >
                        {rec.matchScore}% match
                      </Badge>
                    )}
                    {opp.is_sample_data && <Badge variant="warning" size="sm">Sample</Badge>}
                  </div>
                  <span className="text-xs text-[var(--text-secondary)] font-mono inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {opp.deadline}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-main)]">{opp.title}</h3>
                  <p className="text-xs font-medium text-[var(--accent)] mt-0.5">{opp.organization}</p>
                </div>

                <p className="text-xs text-[var(--text-secondary)]">{opp.description}</p>
                <div className="text-xs text-[var(--text-secondary)] flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {opp.location}</span>
                  {opp.compensation && <span>{opp.compensation}</span>}
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">Eligibility: {opp.eligibility}</p>
                {rec && rec.reasons.length > 0 && (
                  <p className="text-[11px] text-[var(--text-secondary)] bg-[var(--bg-subtle)] border border-[var(--border)] rounded px-2 py-1">
                    {rec.reasons[0]}
                  </p>
                )}

                <div className="flex flex-wrap gap-1 pt-1">
                  {opp.required_skills.map((s) => (
                    <Badge key={s} variant="default" size="sm">{s}</Badge>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleTrack(opp.id, 'bookmarked')}
                    className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-md text-xs border transition-colors ${
                      app?.status === 'bookmarked'
                        ? 'bg-[var(--warning-bg)] border-[var(--warning-border)] text-[var(--warning)]'
                        : 'border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Bookmark className="w-3 h-3" /> Save
                  </button>
                  <select
                    value={app?.status || ''}
                    onChange={(e) => e.target.value && handleTrack(opp.id, e.target.value as any)}
                    className="h-8 bg-[var(--bg-surface)] border border-[var(--border)] rounded-md px-2 text-xs text-[var(--text-main)]"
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
                    Apply <ExternalLink className="w-3 h-3" />
                  </Button>
                </a>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
