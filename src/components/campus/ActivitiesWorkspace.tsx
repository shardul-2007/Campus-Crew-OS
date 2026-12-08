'use client';

import React, { useState, useMemo } from 'react';
import { ACTIVITY_CATEGORIES, StudentActivity } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Plus, Search, ExternalLink, Trash2, Activity } from 'lucide-react';

interface Props {
  initialActivities: StudentActivity[];
  reviewQueue: StudentActivity[];
  canVerify: boolean;
}

export function ActivitiesWorkspace({ initialActivities, reviewQueue, canVerify }: Props) {
  const [activities, setActivities] = useState<StudentActivity[]>(initialActivities);
  const [queue, setQueue] = useState<StudentActivity[]>(reviewQueue);
  const [tab, setTab] = useState<'mine' | 'verify'>('mine');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(ACTIVITY_CATEGORIES[0]);
  const [organizer, setOrganizer] = useState('');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('');
  const [participationType, setParticipationType] = useState<StudentActivity['participation_type']>('participant');
  const [position, setPosition] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [linksText, setLinksText] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'institution' | 'private'>('public');
  const [description, setDescription] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const filtered = useMemo(() => {
    const source = tab === 'verify' ? queue : activities;
    return source
      .filter((a) => {
        if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
        if (statusFilter !== 'all' && a.verification_status !== statusFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return (
            a.title.toLowerCase().includes(q) ||
            a.organizer.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q) ||
            a.skills_gained.some((s) => s.toLowerCase().includes(q))
          );
        }
        return true;
      })
      .sort((a, b) => {
        const diff = new Date(b.start_date).getTime() - new Date(a.start_date).getTime();
        return sortBy === 'newest' ? diff : -diff;
      });
  }, [tab, activities, queue, categoryFilter, statusFilter, search, sortBy]);

  const submitActivity = async (allowDuplicate = false) => {
    const resp = await fetch('/api/campus/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description,
        category,
        organizer,
        start_date: startDate,
        end_date: endDate || undefined,
        participation_type: participationType,
        position: position || undefined,
        skills_gained: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        relevant_links: linksText.split(',').map((s) => s.trim()).filter(Boolean),
        visibility,
        evidence_name: evidenceUrl ? 'supporting-evidence.pdf' : undefined,
        evidence_url: evidenceUrl || undefined,
        evidence_type: 'application/pdf',
        evidence_size: 20480,
        allow_duplicate: allowDuplicate,
      }),
    });
    return resp;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let resp = await submitActivity(false);
      let json = await resp.json();
      if (resp.status === 409) {
        const proceed = window.confirm(`${json.error}\n\nSubmit anyway as a separate record?`);
        if (!proceed) {
          notify(json.error || 'Duplicate activity prevented.');
          return;
        }
        resp = await submitActivity(true);
        json = await resp.json();
      }
      if (!json.success) {
        notify(json.error || 'Failed to add activity');
        return;
      }
      setActivities((prev) => [json.data, ...prev]);
      setShowForm(false);
      setTitle('');
      setDescription('');
      setOrganizer('');
      setPosition('');
      setSkillsText('');
      setLinksText('');
      setEvidenceUrl('');
      notify('Activity recorded and submitted for faculty verification.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (activityId: string, decision: 'approved' | 'rejected') => {
    const resp = await fetch('/api/campus/activities', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activityId, decision }),
    });
    const json = await resp.json();
    if (json.success) {
      setQueue((prev) => prev.filter((a) => a.id !== activityId));
      setActivities((prev) => prev.map((a) => (a.id === activityId ? json.data : a)));
      notify(`Activity marked ${decision}.`);
    }
  };

  const handleDelete = async (id: string) => {
    const resp = await fetch(`/api/campus/activities?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (resp.ok) {
      setActivities((prev) => prev.filter((a) => a.id !== id));
      notify('Activity removed.');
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
        title="Activities"
        description={`Track, verify, and organize participation across all ${ACTIVITY_CATEGORIES.length} campus and professional categories.`}
        actions={
          <>
            {canVerify && (
              <div className="inline-flex bg-[var(--bg-subtle)] p-0.5 rounded-md border border-[var(--border)] text-xs">
                <button
                  onClick={() => setTab('mine')}
                  className={`px-2.5 py-1 rounded font-medium ${tab === 'mine' ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm' : 'text-[var(--text-secondary)]'}`}
                >
                  My Timeline ({activities.length})
                </button>
                <button
                  onClick={() => setTab('verify')}
                  className={`px-2.5 py-1 rounded font-medium ${tab === 'verify' ? 'bg-[var(--bg-surface)] text-[var(--text-main)] shadow-sm' : 'text-[var(--text-secondary)]'}`}
                >
                  Verification Queue ({queue.length})
                </button>
              </div>
            )}
            <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
              <Plus className="w-3.5 h-3.5" /> Log activity
            </Button>
          </>
        }
      />

      {/* Compact Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Total activities</p>
          <p className="text-xl font-semibold text-[var(--text-main)] mt-1 tabular-nums">{activities.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Faculty verified</p>
          <p className="text-xl font-semibold text-[var(--success)] mt-1 tabular-nums">
            {activities.filter((a) => a.verification_status === 'approved').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Pending review</p>
          <p className="text-xl font-semibold text-[var(--warning)] mt-1 tabular-nums">
            {activities.filter((a) => a.verification_status === 'pending').length}
          </p>
        </Card>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Record new activity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Activity title *</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Smart India Hackathon Finalist" className="ui-input" />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Category *</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="ui-input">
                  {ACTIVITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Organizer *</label>
                <input required value={organizer} onChange={(e) => setOrganizer(e.target.value)} placeholder="e.g. IEEE Student Branch" className="ui-input" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-[var(--text-main)] mb-1">Start date *</label>
                  <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="ui-input" />
                </div>
                <div>
                  <label className="block font-medium text-[var(--text-main)] mb-1">End date</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="ui-input" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Participation type</label>
                <select value={participationType} onChange={(e) => setParticipationType(e.target.value as any)} className="ui-input">
                  <option value="participant">Participant</option>
                  <option value="winner">Winner / Finalist</option>
                  <option value="organizer">Organizer</option>
                  <option value="speaker">Speaker</option>
                  <option value="volunteer">Volunteer</option>
                  <option value="mentor">Mentor</option>
                  <option value="contributor">Contributor</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Position / achievement</label>
                <input value={position} onChange={(e) => setPosition(e.target.value)} placeholder="e.g. 1st Place" className="ui-input" />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Skills gained (comma-separated)</label>
                <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="TypeScript, React" className="ui-input" />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Visibility</label>
                <select value={visibility} onChange={(e) => setVisibility(e.target.value as any)} className="ui-input">
                  <option value="public">Public portfolio</option>
                  <option value="institution">Institution only</option>
                  <option value="private">Private</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Relevant links (comma-separated)</label>
                <input value={linksText} onChange={(e) => setLinksText(e.target.value)} placeholder="https://github.com/..." className="ui-input" />
              </div>
              <div>
                <label className="block font-medium text-[var(--text-main)] mb-1">Supporting document / certificate URL</label>
                <input value={evidenceUrl} onChange={(e) => setEvidenceUrl(e.target.value)} placeholder="https://..." className="ui-input" />
              </div>
              <div className="md:col-span-2">
                <label className="block font-medium text-[var(--text-main)] mb-1">Description *</label>
                <textarea required minLength={10} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Summarize outcomes and impact..." className="ui-textarea" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm" isLoading={submitting}>Save activity</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Filters */}
      <Card className="p-3 flex flex-col md:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, organizer, skill, or category..."
            className="ui-input pl-8 text-xs"
          />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="ui-input md:w-52 text-xs">
          <option value="all">All 30 categories</option>
          {ACTIVITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="ui-input md:w-40 text-xs">
          <option value="all">All statuses</option>
          <option value="approved">Verified</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="ui-input md:w-36 text-xs">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </Card>

      {/* Activity List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No matching activities"
          description="Record academic milestones, hackathons, volunteering, or internships to build a verified timeline."
          action={<Button size="sm" variant="primary" onClick={() => setShowForm(true)}>Log activity</Button>}
        />
      ) : (
        <Card className="divide-y divide-[var(--border)]">
          {filtered.map((act) => (
            <div key={act.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" size="sm">{act.category}</Badge>
                  <Badge
                    variant={
                      act.verification_status === 'approved'
                        ? 'success'
                        : act.verification_status === 'rejected'
                        ? 'danger'
                        : 'warning'
                    }
                    size="sm"
                  >
                    {act.verification_status}
                  </Badge>
                  <span className="text-xs text-[var(--text-secondary)] font-mono">
                    {act.start_date}{act.end_date ? ` – ${act.end_date}` : ''}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-[var(--text-main)]">{act.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {act.organizer} · {act.participation_type}{act.position ? ` · ${act.position}` : ''}
                </p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{act.description}</p>

                {(act.skills_gained.length > 0 || act.relevant_links.length > 0) && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {act.skills_gained.map((s) => (
                      <Badge key={s} variant="default" size="sm">{s}</Badge>
                    ))}
                    {act.relevant_links.map((l) => (
                      <a key={l} href={l} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline ml-1">
                        Link <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {tab === 'verify' && canVerify ? (
                  <>
                    <Button size="sm" variant="primary" onClick={() => handleVerify(act.id, 'approved')}>Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => handleVerify(act.id, 'rejected')}>Reject</Button>
                  </>
                ) : (
                  <button
                    onClick={() => handleDelete(act.id)}
                    className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--bg-subtle)]"
                    title="Delete activity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
