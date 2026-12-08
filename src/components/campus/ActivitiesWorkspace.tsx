'use client';

import React, { useState, useMemo } from 'react';
import { ACTIVITY_CATEGORIES, StudentActivity } from '@/types/campus';
import { Button } from '@/components/ui/button';
import {
  Plus,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  ExternalLink,
  Trash2,
  ShieldCheck,
  Award,
  BarChart2,
} from 'lucide-react';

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

  // Form fields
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

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    activities.forEach((a) => {
      counts[a.category] = (counts[a.category] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [activities]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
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
        }),
      });
      const json = await resp.json();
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
      notify('Activity recorded and submitted for faculty verification!');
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
      notify('Activity deleted.');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-950 border border-emerald-500 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-2xl">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Student Activity Hub</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track, verify, and showcase achievements across all {ACTIVITY_CATEGORIES.length} campus &amp; professional categories.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canVerify && (
            <div className="flex bg-slate-200 dark:bg-slate-900 p-1 rounded-lg border border-slate-300 dark:border-slate-800 text-xs">
              <button
                onClick={() => setTab('mine')}
                className={`px-3 py-1 rounded-md font-semibold ${tab === 'mine' ? 'bg-emerald-500 text-black' : 'text-slate-600 dark:text-slate-400'}`}
              >
                My Timeline ({activities.length})
              </button>
              <button
                onClick={() => setTab('verify')}
                className={`px-3 py-1 rounded-md font-semibold ${tab === 'verify' ? 'bg-cyan-500 text-black' : 'text-slate-600 dark:text-slate-400'}`}
              >
                Verification Queue ({queue.length})
              </button>
            </div>
          )}
          <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4 mr-1" />
            Log Activity
          </Button>
        </div>
      </div>

      {/* Stats + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase text-slate-400">Total Activities</span>
          <div className="text-2xl font-black font-mono mt-1">{activities.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase text-emerald-500">Faculty Verified</span>
          <div className="text-2xl font-black font-mono text-emerald-500 mt-1">
            {activities.filter((a) => a.verification_status === 'approved').length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase text-amber-500">Pending Review</span>
          <div className="text-2xl font-black font-mono text-amber-500 mt-1">
            {activities.filter((a) => a.verification_status === 'pending').length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400 mb-1.5">
            <BarChart2 className="w-3.5 h-3.5 text-emerald-500" />
            Top Categories
          </div>
          <div className="flex flex-wrap gap-1">
            {categoryBreakdown.length > 0 ? (
              categoryBreakdown.map(([cat, count]) => (
                <span key={cat} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {cat}: {count}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">No activities logged yet</span>
            )}
          </div>
        </div>
      </div>

      {/* Create Activity Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-500">Record New Student Activity</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Activity Title *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Smart India Hackathon Regional Finalist" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Category (30 Supported) *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
                {ACTIVITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Organizer / Organization *</label>
              <input required value={organizer} onChange={(e) => setOrganizer(e.target.value)} placeholder="e.g. IEEE Student Branch / Google" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 mb-1">Start Date *</label>
                <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">End Date</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
              </div>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Participation Type</label>
              <select value={participationType} onChange={(e) => setParticipationType(e.target.value as any)} className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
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
              <label className="block text-slate-400 mb-1">Position / Achievement</label>
              <input value={position} onChange={(e) => setPosition(e.target.value)} placeholder="e.g. 1st Place / Paper Accepted" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Skills Gained (comma-separated)</label>
              <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="TypeScript, React, Public Speaking" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Visibility</label>
              <select value={visibility} onChange={(e) => setVisibility(e.target.value as any)} className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
                <option value="public">Public Portfolio</option>
                <option value="institution">Institution Only</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Relevant Links (comma-separated URLs)</label>
              <input value={linksText} onChange={(e) => setLinksText(e.target.value)} placeholder="https://github.com/..." className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Certificate / Evidence URL</label>
              <input value={evidenceUrl} onChange={(e) => setEvidenceUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-slate-400 mb-1">Description &amp; Impact *</label>
              <textarea required minLength={10} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what you built, contributed, or achieved..." className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Activity'}
            </Button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, organizer, skill, or category..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
          />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs">
          <option value="all">All 30 Categories</option>
          {ACTIVITY_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs">
          <option value="all">All Verification States</option>
          <option value="approved">Verified</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Activity Timeline */}
      {filtered.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
          No activities match the current filter. Click &ldquo;Log Activity&rdquo; to record your achievements.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((act) => (
            <div key={act.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    {act.category}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {act.start_date}{act.end_date ? ` → ${act.end_date}` : ''}
                  </span>
                  {act.verification_status === 'approved' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-800">
                      <CheckCircle2 className="w-3 h-3" /> Verified {act.verified_by_name ? `by ${act.verified_by_name}` : ''}
                    </span>
                  ) : act.verification_status === 'rejected' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                      <XCircle className="w-3 h-3" /> Rejected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/60 text-amber-300 border border-amber-800">
                      <Clock className="w-3 h-3" /> Pending Verification
                    </span>
                  )}
                  <span className="text-[10px] uppercase font-mono text-slate-400">[{act.visibility}]</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">{act.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>{act.organizer}</strong> • {act.participation_type}
                  {act.position ? ` • ${act.position}` : ''}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{act.description}</p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {act.skills_gained.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-mono">
                      {s}
                    </span>
                  ))}
                  {act.relevant_links.map((l) => (
                    <a key={l} href={l} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-emerald-500 hover:underline ml-2">
                      Link <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {tab === 'verify' && canVerify ? (
                  <>
                    <Button size="sm" variant="primary" onClick={() => handleVerify(act.id, 'approved')}>
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleVerify(act.id, 'rejected')}>
                      Reject
                    </Button>
                  </>
                ) : (
                  <button
                    onClick={() => handleDelete(act.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Delete activity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
