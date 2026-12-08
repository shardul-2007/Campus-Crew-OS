'use client';

import React, { useState } from 'react';
import { Hackathon, HackathonTeam, HackathonSubmission } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Plus, ExternalLink, Gavel } from 'lucide-react';

interface Props {
  initialHackathons: Hackathon[];
  initialTeams: HackathonTeam[];
  initialSubmissions: HackathonSubmission[];
  canJudge: boolean;
  canCreate: boolean;
}

export function HackathonsWorkspace({
  initialHackathons,
  initialTeams,
  initialSubmissions,
  canJudge,
  canCreate,
}: Props) {
  const [hackathons, setHackathons] = useState<Hackathon[]>(initialHackathons);
  const [selected, setSelected] = useState<Hackathon | null>(initialHackathons[0] || null);
  const [teams, setTeams] = useState<HackathonTeam[]>(initialTeams);
  const [submissions, setSubmissions] = useState<HackathonSubmission[]>(initialSubmissions);
  const [teamName, setTeamName] = useState('');
  const [lookingFor, setLookingFor] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [projTitle, setProjTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState(initialTeams[0]?.id || '');
  const [judgeSubId, setJudgeSubId] = useState<string | null>(null);
  const [scores, setScores] = useState({ innovation: 9, execution: 9, impact: 9, presentation: 8, feedback: '' });
  const [toast, setToast] = useState<string | null>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const selectHackathon = async (h: Hackathon) => {
    setSelected(h);
    const r = await fetch(`/api/campus/hackathons?id=${encodeURIComponent(h.id)}`);
    const j = await r.json();
    if (j.success) {
      setTeams(j.data.teams);
      setSubmissions(j.data.submissions);
      setSelectedTeamId(j.data.teams[0]?.id || '');
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const r = await fetch('/api/campus/hackathons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_team',
        hackathonId: selected.id,
        name: teamName,
        lookingFor: lookingFor.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    const j = await r.json();
    if (j.success) {
      setTeams((prev) => [...prev, j.data]);
      setSelectedTeamId(j.data.id);
      setTeamName('');
      notify(`Team "${j.data.name}" created. Invite code: ${j.data.invite_code}`);
    } else {
      notify(j.error || 'Sign in to create a team');
    }
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/campus/hackathons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'join_team', teamIdOrCode: inviteCode.trim() }),
    });
    const j = await r.json();
    if (j.success) {
      setTeams((prev) => prev.map((t) => (t.id === j.data.id ? j.data : t)));
      setInviteCode('');
      notify(`Joined team ${j.data.name}.`);
    } else {
      notify(j.error || 'Invalid invite code');
    }
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !selectedTeamId) return;
    const r = await fetch('/api/campus/hackathons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'submit_project',
        hackathon_id: selected.id,
        team_id: selectedTeamId,
        project_title: projTitle,
        tagline,
        description: tagline,
        tech_stack: ['Next.js', 'TypeScript'],
        github_url: githubUrl,
        demo_url: demoUrl || undefined,
      }),
    });
    const j = await r.json();
    if (j.success) {
      setProjTitle('');
      setTagline('');
      setGithubUrl('');
      setDemoUrl('');
      selectHackathon(selected);
      notify('Hackathon project submitted.');
    } else {
      notify(j.error || 'Submission failed');
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judgeSubId || !selected) return;
    const r = await fetch('/api/campus/hackathons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'evaluate_submission', submissionId: judgeSubId, ...scores }),
    });
    const j = await r.json();
    if (j.success) {
      setJudgeSubId(null);
      selectHackathon(selected);
      notify('Evaluation recorded.');
    } else {
      notify(j.error || 'Evaluation failed');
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
        title="Hackathons"
        description="Discover competitions, form teams, submit GitHub and demo links, and manage judge scorecards."
        actions={
          canCreate && (
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                const r = await fetch('/api/campus/hackathons', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'create_hackathon',
                    title: `Campus Sprint Hack ${new Date().getFullYear()}`,
                    description: 'Weekend student software engineering sprint.',
                  }),
                });
                const j = await r.json();
                if (j.success) {
                  setHackathons((prev) => [j.data, ...prev]);
                  notify('Hackathon published.');
                }
              }}
            >
              <Plus className="w-3.5 h-3.5" /> Host hackathon
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hackathons.map((h) => (
          <div
            key={h.id}
            onClick={() => selectHackathon(h)}
            className={`p-5 rounded-lg border cursor-pointer transition-colors bg-[var(--bg-surface)] ${
              selected?.id === h.id ? 'border-[var(--accent)]' : 'border-[var(--border)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <Badge variant="outline" size="sm">{h.scope.replace('_', ' ')} · {h.status}</Badge>
              {h.is_sample_data && <Badge variant="warning" size="sm">Sample</Badge>}
            </div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">{h.title}</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">{h.description}</p>
            <div className="mt-3 text-xs text-[var(--text-secondary)] font-mono flex flex-wrap gap-3">
              <span>Team size: {h.min_team_size}–{h.max_team_size}</span>
              <span>Deadline: {h.submission_deadline}</span>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <Card className="p-4 space-y-3 text-xs">
              <h3 className="text-sm font-semibold text-[var(--text-main)]">Create or join team</h3>
              <form onSubmit={handleCreateTeam} className="space-y-2">
                <input required value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Team name" className="ui-input text-xs" />
                <input value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} placeholder="Looking for (e.g. Designer, ML)" className="ui-input text-xs" />
                <Button type="submit" size="sm" variant="primary" className="w-full">Create team</Button>
              </form>

              <form onSubmit={handleJoinTeam} className="pt-3 border-t border-[var(--border)] flex gap-2">
                <input required value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="Invite code (e.g. BIN-2026)" className="ui-input font-mono text-xs flex-1" />
                <Button type="submit" size="sm" variant="outline">Join</Button>
              </form>
            </Card>

            <Card>
              <CardHeader><CardTitle>Teams ({teams.length})</CardTitle></CardHeader>
              <CardContent className="p-0 divide-y divide-[var(--border)]">
                {teams.map((t) => (
                  <div key={t.id} className="px-4 py-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--text-main)]">{t.name}</span>
                      <span className="font-mono text-[11px] text-[var(--accent)]">{t.invite_code}</span>
                    </div>
                    <p className="text-[var(--text-secondary)] mt-1">
                      {t.members.map((m) => m.user_name).join(', ')}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <Card className="p-5">
              <form onSubmit={handleSubmitProject} className="space-y-3 text-xs">
                <h3 className="text-sm font-semibold text-[var(--text-main)]">Submit project</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)} className="ui-input text-xs">
                    {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <input required value={projTitle} onChange={(e) => setProjTitle(e.target.value)} placeholder="Project title" className="ui-input text-xs" />
                  <input required type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="GitHub URL" className="ui-input text-xs" />
                  <input type="url" value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} placeholder="Live demo URL (optional)" className="ui-input text-xs" />
                </div>
                <input required value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="One-line summary" className="ui-input text-xs" />
                <Button type="submit" size="sm" variant="primary" disabled={!selectedTeamId}>Submit project</Button>
              </form>
            </Card>

            <Card>
              <CardHeader><CardTitle>Submissions &amp; Leaderboard ({submissions.length})</CardTitle></CardHeader>
              <CardContent className="p-0 divide-y divide-[var(--border)]">
                {submissions.map((sub, idx) => (
                  <div key={sub.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[var(--text-secondary)]">#{sub.rank || idx + 1}</span>
                        <span className="font-semibold text-sm text-[var(--text-main)]">{sub.project_title}</span>
                        <span className="text-[var(--text-secondary)]">by {sub.team_name}</span>
                      </div>
                      <p className="text-[var(--text-secondary)] mt-0.5">{sub.tagline}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <a href={sub.github_url} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                          GitHub <ExternalLink className="w-3 h-3" />
                        </a>
                        {sub.demo_url && (
                          <a href={sub.demo_url} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                            Demo <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold text-sm text-[var(--text-main)]">{sub.average_score}/40</span>
                      {canJudge && (
                        <Button size="sm" variant="outline" onClick={() => setJudgeSubId(sub.id)}>
                          <Gavel className="w-3.5 h-3.5" /> Score
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>

              {judgeSubId && (
                <form onSubmit={handleEvaluate} className="m-4 p-4 rounded-md border border-[var(--border)] bg-[var(--bg-page)] space-y-3 text-xs">
                  <h4 className="font-semibold text-[var(--text-main)]">Judge Scorecard (1–10)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <label>Innovation <input type="number" min={1} max={10} value={scores.innovation} onChange={(e) => setScores({ ...scores, innovation: Number(e.target.value) })} className="ui-input mt-1" /></label>
                    <label>Execution <input type="number" min={1} max={10} value={scores.execution} onChange={(e) => setScores({ ...scores, execution: Number(e.target.value) })} className="ui-input mt-1" /></label>
                    <label>Impact <input type="number" min={1} max={10} value={scores.impact} onChange={(e) => setScores({ ...scores, impact: Number(e.target.value) })} className="ui-input mt-1" /></label>
                    <label>Presentation <input type="number" min={1} max={10} value={scores.presentation} onChange={(e) => setScores({ ...scores, presentation: Number(e.target.value) })} className="ui-input mt-1" /></label>
                  </div>
                  <input required value={scores.feedback} onChange={(e) => setScores({ ...scores, feedback: e.target.value })} placeholder="Judge feedback..." className="ui-input" />
                  <div className="flex justify-end gap-2">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setJudgeSubId(null)}>Cancel</Button>
                    <Button type="submit" size="sm" variant="primary">Save score</Button>
                  </div>
                </form>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
