'use client';

import React, { useState } from 'react';
import { Hackathon, HackathonTeam, HackathonSubmission } from '@/types/campus';
import { Button } from '@/components/ui/button';
import { Code2, Users, Trophy, Plus, ExternalLink, Gavel } from 'lucide-react';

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
      notify(`Team "${j.data.name}" created! Invite Code: ${j.data.invite_code}`);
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
      notify(`Joined team ${j.data.name}!`);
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
      notify('Hackathon project submitted!');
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
      notify('Evaluation recorded & leaderboard updated!');
    } else {
      notify(j.error || 'Evaluation failed');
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
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Hackathon &amp; Competition Hub</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Form teams, submit GitHub repositories &amp; live demos, evaluate submissions, and track leaderboards.
          </p>
        </div>
        {canCreate && (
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
                notify('New hackathon published!');
              }
            }}
          >
            <Plus className="w-4 h-4 mr-1" /> Quick Host Hackathon
          </Button>
        )}
      </div>

      {/* Hackathon Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hackathons.map((h) => (
          <div
            key={h.id}
            onClick={() => selectHackathon(h)}
            className={`p-5 rounded-2xl border cursor-pointer transition-all ${
              selected?.id === h.id
                ? 'bg-emerald-500/10 border-emerald-500'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase font-bold text-emerald-500">{h.scope.replace('_', ' ')} • {h.status}</span>
              {h.is_sample_data && <span className="text-[10px] font-mono bg-amber-950/60 text-amber-300 px-2 py-0.5 rounded">Sample Competition</span>}
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{h.title}</h2>
            <p className="text-xs text-slate-500 mt-1">{h.description}</p>
            <div className="mt-3 text-[11px] font-mono text-slate-400 flex flex-wrap gap-3">
              <span>Team size: {h.min_team_size}-{h.max_team_size}</span>
              <span>Submit by: {h.submission_deadline}</span>
              {h.prize_pool && <span className="text-emerald-500">{h.prize_pool}</span>}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Team Creation & Join */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-500" /> Create Team
              </h3>
              <form onSubmit={handleCreateTeam} className="space-y-2">
                <input required value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Team Name" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
                <input value={lookingFor} onChange={(e) => setLookingFor(e.target.value)} placeholder="Looking for roles (e.g. Designer, ML)" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
                <Button type="submit" size="sm" variant="primary" className="w-full">Create Team</Button>
              </form>

              <form onSubmit={handleJoinTeam} className="pt-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                <input required value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="Invite Code (e.g. BIN-2026)" className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 font-mono" />
                <Button type="submit" size="sm" variant="outline">Join</Button>
              </form>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
              <h3 className="font-bold text-slate-900 dark:text-white">Registered Teams ({teams.length})</h3>
              {teams.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">{t.name}</span>
                    <span className="font-mono text-[10px] text-emerald-500">{t.invite_code}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Members: {t.members.map((m) => m.user_name).join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Submission Form & Leaderboard */}
          <div className="lg:col-span-2 space-y-5">
            <form onSubmit={handleSubmitProject} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-cyan-500" /> Submit Team Project
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800">
                  {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <input required value={projTitle} onChange={(e) => setProjTitle(e.target.value)} placeholder="Project Title" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
                <input required type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="GitHub Repo URL (https://...)" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
                <input type="url" value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} placeholder="Live Demo URL (optional)" className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
              </div>
              <input required value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="One-line summary & problem solved" className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800" />
              <Button type="submit" size="sm" variant="primary" disabled={!selectedTeamId}>Submit Project</Button>
            </form>

            {/* Leaderboard & Judge Panel */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" /> Submissions &amp; Live Leaderboard ({submissions.length})
              </h3>
              <div className="space-y-3">
                {submissions.map((sub, idx) => (
                  <div key={sub.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-amber-400">#{sub.rank || idx + 1}</span>
                        <span className="font-bold text-slate-900 dark:text-white text-sm">{sub.project_title}</span>
                        <span className="text-slate-400">by {sub.team_name}</span>
                      </div>
                      <p className="text-slate-500 mt-0.5">{sub.tagline}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <a href={sub.github_url} target="_blank" rel="noreferrer" className="text-emerald-500 hover:underline inline-flex items-center gap-1">
                          GitHub <ExternalLink className="w-3 h-3" />
                        </a>
                        {sub.demo_url && (
                          <a href={sub.demo_url} target="_blank" rel="noreferrer" className="text-cyan-500 hover:underline inline-flex items-center gap-1">
                            Live Demo <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-[10px] uppercase font-mono text-slate-400">Score</div>
                        <div className="text-lg font-black font-mono text-emerald-500">{sub.average_score}/40</div>
                      </div>
                      {canJudge && (
                        <Button size="sm" variant="outline" onClick={() => setJudgeSubId(sub.id)}>
                          <Gavel className="w-3.5 h-3.5 mr-1" /> Judge
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {judgeSubId && (
                <form onSubmit={handleEvaluate} className="p-4 rounded-xl border border-cyan-500/40 bg-cyan-950/20 space-y-3 text-xs">
                  <h4 className="font-bold text-cyan-400">Judge Evaluation Rubric (1-10 per criterion)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <label>Innovation <input type="number" min={1} max={10} value={scores.innovation} onChange={(e) => setScores({ ...scores, innovation: Number(e.target.value) })} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-800" /></label>
                    <label>Execution <input type="number" min={1} max={10} value={scores.execution} onChange={(e) => setScores({ ...scores, execution: Number(e.target.value) })} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-800" /></label>
                    <label>Impact <input type="number" min={1} max={10} value={scores.impact} onChange={(e) => setScores({ ...scores, impact: Number(e.target.value) })} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-800" /></label>
                    <label>Presentation <input type="number" min={1} max={10} value={scores.presentation} onChange={(e) => setScores({ ...scores, presentation: Number(e.target.value) })} className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-800" /></label>
                  </div>
                  <input required value={scores.feedback} onChange={(e) => setScores({ ...scores, feedback: e.target.value })} placeholder="Constructive judge feedback..." className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800" />
                  <div className="flex justify-end gap-2">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setJudgeSubId(null)}>Cancel</Button>
                    <Button type="submit" size="sm" variant="primary">Save Evaluation</Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
