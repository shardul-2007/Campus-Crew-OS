'use client';

import React, { useState } from 'react';
import { CampusProject } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { FolderGit2, Plus, ExternalLink, CheckCircle2, Circle, MessageSquare } from 'lucide-react';

interface Props {
  initialProjects: CampusProject[];
  currentUserId?: string;
  canReview: boolean;
}

export function ProjectsWorkspace({ initialProjects, currentUserId, canReview }: Props) {
  const [projects, setProjects] = useState<CampusProject[]>(initialProjects);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [techStack, setTechStack] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [milestonesText, setMilestonesText] = useState('');
  const [reviewText, setReviewText] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/campus/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        summary,
        tech_stack: techStack.split(',').map((s) => s.trim()).filter(Boolean),
        github_url: githubUrl || undefined,
        live_url: liveUrl || undefined,
        milestones: milestonesText.split(',').map((s) => s.trim()).filter(Boolean),
        status: 'in_progress',
        is_public: true,
      }),
    });
    const j = await r.json();
    if (j.success) {
      setProjects((prev) => [j.data, ...prev]);
      setShowForm(false);
      setTitle('');
      setSummary('');
      notify('Project workspace created!');
    } else {
      notify(j.error || 'Sign in to create projects');
    }
  };

  const toggleMilestone = async (projectId: string, milestoneId: string) => {
    const r = await fetch('/api/campus/projects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, milestoneId }),
    });
    const j = await r.json();
    if (j.success) {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? j.data : p)));
    }
  };

  const submitReview = async (projectId: string) => {
    const review = reviewText[projectId];
    if (!review) return;
    const r = await fetch('/api/campus/projects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'faculty_review', projectId, review }),
    });
    const j = await r.json();
    if (j.success) {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? j.data : p)));
      notify('Faculty review added!');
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
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Project &amp; Portfolio Workspace</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Collaborate on individual or team projects, track milestones, receive faculty reviews, and showcase public builds.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-1" /> New Project
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
          <h2 className="font-bold text-emerald-500">Create Project Workspace</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project Title" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input value={techStack} onChange={(e) => setTechStack(e.target.value)} placeholder="Tech Stack (e.g. Next.js, PostgreSQL)" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="GitHub URL" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
            <input type="url" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="Live Demo URL" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          </div>
          <input required value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short project summary" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          <input value={milestonesText} onChange={(e) => setMilestonesText(e.target.value)} placeholder="Milestones (comma-separated, e.g. Schema Design, API Build, Testing)" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm">Create Project</Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {projects.map((p) => (
          <div key={p.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-mono uppercase font-bold text-emerald-500 flex items-center gap-1">
                  <FolderGit2 className="w-3.5 h-3.5" /> {p.status.replace('_', ' ')}
                </span>
                <span className="text-[11px] text-slate-400">By {p.owner_name}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{p.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{p.summary}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {p.tech_stack.map((t) => (
                <span key={t} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-mono">
                  {t}
                </span>
              ))}
            </div>

            {p.milestones.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-slate-400">Milestones</div>
                {p.milestones.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={p.owner_id !== currentUserId}
                    onClick={() => toggleMilestone(p.id, m.id)}
                    className="w-full flex items-center gap-2 text-left text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 disabled:opacity-80"
                  >
                    {m.is_completed ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Circle className="w-4 h-4 text-slate-400 shrink-0" />}
                    <span className={m.is_completed ? 'line-through text-slate-400' : ''}>{m.title}</span>
                  </button>
                ))}
              </div>
            )}

            {p.faculty_review && (
              <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-800/50 text-xs text-cyan-200">
                <strong>Faculty Review ({p.reviewed_by_name}):</strong> {p.faculty_review}
              </div>
            )}

            {canReview && (
              <div className="flex gap-2">
                <input
                  value={reviewText[p.id] || ''}
                  onChange={(e) => setReviewText({ ...reviewText, [p.id]: e.target.value })}
                  placeholder="Add faculty review..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                />
                <Button size="sm" variant="outline" onClick={() => submitReview(p.id)}>
                  <MessageSquare className="w-3.5 h-3.5 mr-1" /> Review
                </Button>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
              {p.github_url && (
                <a href={p.github_url} target="_blank" rel="noreferrer" className="text-emerald-500 hover:underline inline-flex items-center gap-1">
                  GitHub <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {p.live_url && (
                <a href={p.live_url} target="_blank" rel="noreferrer" className="text-cyan-500 hover:underline inline-flex items-center gap-1">
                  Live Demo <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
