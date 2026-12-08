'use client';

import React, { useState } from 'react';
import { CampusProject } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Plus, ExternalLink, CheckCircle2, Circle } from 'lucide-react';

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
      notify('Project created.');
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
      notify('Faculty review saved.');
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
        title="Projects"
        description="Build individual or team software projects, track milestones, and publish verified showcases."
        actions={
          <Button variant="primary" size="sm" onClick={() => setShowForm(!showForm)}>
            <Plus className="w-3.5 h-3.5" /> New project
          </Button>
        }
      />

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleCreate} className="space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Create project workspace</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project title" className="ui-input" />
              <input value={techStack} onChange={(e) => setTechStack(e.target.value)} placeholder="Tech stack (comma-separated)" className="ui-input" />
              <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="GitHub URL" className="ui-input" />
              <input type="url" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="Live demo URL" className="ui-input" />
            </div>
            <input required value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short summary" className="ui-input" />
            <input value={milestonesText} onChange={(e) => setMilestonesText(e.target.value)} placeholder="Milestones (comma-separated)" className="ui-input" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm">Create</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <Card key={p.id} className="p-5 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <Badge variant="outline" size="sm">{p.status.replace('_', ' ')}</Badge>
                <span className="text-xs text-[var(--text-secondary)]">By {p.owner_name}</span>
              </div>
              <h3 className="text-base font-semibold text-[var(--text-main)]">{p.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{p.summary}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {p.tech_stack.map((t) => <Badge key={t} variant="default" size="sm">{t}</Badge>)}
            </div>

            {p.milestones.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-[var(--text-secondary)]">Milestones</p>
                {p.milestones.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={p.owner_id !== currentUserId}
                    onClick={() => toggleMilestone(p.id, m.id)}
                    className="w-full flex items-center gap-2 text-left text-xs px-3 py-2 rounded-md bg-[var(--bg-page)] border border-[var(--border)] disabled:opacity-80"
                  >
                    {m.is_completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span className={m.is_completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-main)]'}>
                      {m.title}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {p.faculty_review && (
              <div className="p-3 rounded-md bg-[var(--info-bg)] border border-[var(--info-border)] text-xs text-[var(--text-main)]">
                <strong>Faculty review ({p.reviewed_by_name}):</strong> {p.faculty_review}
              </div>
            )}

            {canReview && (
              <div className="flex gap-2">
                <input
                  value={reviewText[p.id] || ''}
                  onChange={(e) => setReviewText({ ...reviewText, [p.id]: e.target.value })}
                  placeholder="Add faculty review..."
                  className="ui-input text-xs flex-1"
                />
                <Button size="sm" variant="outline" onClick={() => submitReview(p.id)}>Review</Button>
              </div>
            )}

            <div className="flex items-center gap-4 pt-2 border-t border-[var(--border)] text-xs">
              {p.github_url && (
                <a href={p.github_url} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                  GitHub <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {p.live_url && (
                <a href={p.live_url} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                  Live demo <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
