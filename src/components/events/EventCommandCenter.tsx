'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  EventRecord,
  EventStage,
  EventTeamMember,
  EventChecklist,
  EventProof,
  EventWinner,
  EventParticipant,
  EventReport,
  EventFeedback,
  EventImprovement,
  Profile,
  LifecycleStage,
  ProofType,
  Certificate,
} from '@/types/database';
import { CertificateManager } from '@/components/certificates/CertificateGeneratorModal';
import { EventStatusBadge } from './EventStatusBadge';
import { LifecycleBar } from './LifecycleBar';
import { DocumentationScoreGauge } from './DocumentationScoreGauge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  submitEventAction,
  approveEventAction,
  requestChangesAction,
  rejectEventAction,
  transitionLifecycleStageAction,
  toggleChecklistItemAction,
  submitReportAction,
  saveImprovementAction,
} from '@/lib/actions/events';
import { uploadProofAction, verifyProofAction } from '@/lib/actions/proof';
import {
  addParticipantAction,
  addWinnerAction,
  verifyWinnerAction,
  submitRewardAction,
  generateCertificatesAction,
} from '@/lib/actions/winners';
import {
  Trophy,
  CheckCircle2,
  Send,
  Upload,
  Plus,
  FileSpreadsheet,
  Check,
  Info,
  X,
} from 'lucide-react';

interface Props {
  event: EventRecord;
  stages: EventStage[];
  team: EventTeamMember[];
  checklists: EventChecklist[];
  proofs: EventProof[];
  winners: EventWinner[];
  participants: EventParticipant[];
  report?: EventReport;
  feedback: EventFeedback[];
  improvement?: EventImprovement;
  currentUser: Profile;
  certificates?: Certificate[];
}

export function EventCommandCenter({
  event,
  team,
  checklists,
  proofs,
  winners,
  participants,
  report,
  improvement,
  currentUser,
  certificates = [],
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [proofFile, setProofFile] = useState({
    name: 'event-lab-telemetry.png',
    type: 'contest_dashboard' as ProofType,
    desc: 'Assessment dashboard with live participant metrics',
  });
  const [newParticipant, setNewParticipant] = useState({
    name: '',
    email: '',
    department: 'Computer Science',
    year: '3rd Year',
  });
  const [newWinner, setNewWinner] = useState({
    name: '',
    email: '',
    rank: 1,
    notes: 'Top algorithmic score',
  });
  const [improvementForm, setImprovementForm] = useState({
    workedWell: improvement?.worked_well || 'High registration and prompt question clarifications.',
    problems: improvement?.problems || 'Initial internet lag in Lab 4.',
    techIssues: improvement?.technical_issues || 'Resolved by switching to secondary gateway.',
    futureChanges: improvement?.future_changes || 'Provide a 30-min warmup test a day prior.',
    repeat: true,
  });
  const [reportForm, setReportForm] = useState({
    outcomes: report?.outcomes || 'Exceeded expected participation by 25%. High enthusiasm among junior students.',
    feedbackSummary: report?.feedback_summary || 'Overall rating 4.8/5 across 94 participants.',
    socialUrl: 'https://linkedin.com/posts/coderush-2026-recap',
  });

  const isAnalystOrAdmin = currentUser.role === 'analyst' || currentUser.role === 'admin';
  const isOwner = event.created_by === currentUser.id || currentUser.role === 'admin';

  const handleSubmitProposal = async () => {
    setLoading(true);
    try {
      const res = await submitEventAction(event.id);
      if (res.success) {
        setMessage('Event submitted for review.');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setLoading(true);
    try {
      const res = await approveEventAction(event.id, 'Event proposal verified and approved.');
      if (res.success) {
        setMessage('Event approved.');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRequestChanges = async () => {
    const reason = prompt(
      'Specify what changes are required:',
      'Please update expected duration and attach problem verification.'
    );
    if (!reason) return;
    setLoading(true);
    try {
      const res = await requestChangesAction(event.id, reason);
      if (res.success) {
        setMessage('Changes requested.');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    const reason = prompt('Specify rejection reason:', 'Does not meet minimum preparation requirements.');
    if (!reason) return;
    setLoading(true);
    try {
      const res = await rejectEventAction(event.id, reason);
      if (res.success) {
        setMessage('Event rejected.');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTransitionStage = async (targetStage: LifecycleStage) => {
    setLoading(true);
    try {
      const res = await transitionLifecycleStageAction(event.id, targetStage);
      if (res.success) {
        setMessage(`Transitioned to ${targetStage}.`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleChecklist = async (itemId: string, currentVal: boolean) => {
    await toggleChecklistItemAction(itemId, !currentVal);
    router.refresh();
  };

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await uploadProofAction({
        event_id: event.id,
        proof_type: proofFile.type,
        file_name: proofFile.name,
        file_path: `event-proofs/${Date.now()}-${proofFile.name}`,
        mime_type: 'image/png',
        file_size: 2150000,
        description: proofFile.desc,
      });
      setMessage('Proof evidence uploaded.');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyProof = async (proofId: string, status: 'approved' | 'rejected' | 'replacement_requested') => {
    setLoading(true);
    try {
      await verifyProofAction(proofId, status, 'Verified by operations analyst.');
      setMessage(`Proof marked as ${status}.`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleAddParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newParticipant.name || !newParticipant.email) return;
    setLoading(true);
    try {
      await addParticipantAction({
        event_id: event.id,
        name: newParticipant.name,
        hacker_rank_email: newParticipant.email,
        department: newParticipant.department,
        academic_year: newParticipant.year,
        college_name: event.college_name || 'COEP',
      });
      setNewParticipant({ name: '', email: '', department: 'Computer Science', year: '3rd Year' });
      setMessage('Participant added.');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleAddWinner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWinner.name || !newWinner.email) return;
    setLoading(true);
    try {
      await addWinnerAction({
        event_id: event.id,
        name: newWinner.name,
        rank: Number(newWinner.rank),
        hacker_rank_email: newWinner.email,
        notes: newWinner.notes,
      });
      setNewWinner({ name: '', email: '', rank: winners.length + 2, notes: '' });
      setMessage('Winner recorded.');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyWinner = async (winnerId: string) => {
    setLoading(true);
    try {
      await verifyWinnerAction(winnerId);
      setMessage('Winner identity verified.');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReward = async (winnerId: string, rank: number) => {
    setLoading(true);
    try {
      await submitRewardAction({
        event_id: event.id,
        winner_id: winnerId,
        reward_tier: `Tier 1 Rank ${rank} Official Award`,
      });
      setMessage('Reward details submitted.');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCertificates = async (type: 'participation' | 'winner') => {
    setLoading(true);
    try {
      const res = await generateCertificatesAction({ event_id: event.id, type });
      if (res.success) {
        setMessage(`Generated ${res.count} ${type} certificates.`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitReportAction({
        event_id: event.id,
        event_name: event.title,
        event_date: event.start_date.split('T')[0],
        college: event.college_name || 'College',
        organizer_team: `${event.created_by_name} & Campus Crew`,
        event_type: event.event_type_name || 'Coding Contest',
        objective: event.objective || 'Algorithm problem solving',
        platform: event.platform,
        contest_url: event.event_url,
        registration_url: event.registration_url,
        registrations: event.actual_registrations || event.expected_participants,
        participants: event.actual_participants || 94,
        completion_rate: event.completion_rate || 74.5,
        outcomes: reportForm.outcomes,
        feedback_summary: reportForm.feedbackSummary,
        certificates_issued: true,
        social_links: [reportForm.socialUrl],
      });
      setMessage('Event report submitted.');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleSaveImprovement = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveImprovementAction({
        event_id: event.id,
        worked_well: improvementForm.workedWell,
        problems: improvementForm.problems,
        technical_issues: improvementForm.techIssues,
        promotion_notes: 'WhatsApp and college notices drove the highest conversions.',
        participant_feedback: 'Students requested a follow-up dynamic programming workshop.',
        future_changes: improvementForm.futureChanges,
        repeat_format: improvementForm.repeat,
      });
      setMessage('Post-event learnings saved.');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const getNextAction = () => {
    if (event.status === 'draft') return 'Complete setup and submit proposal for review';
    if (event.status === 'submitted') return 'Awaiting operations analyst review and approval';
    if (event.status === 'changes_requested') return 'Modifications requested — update proposal and resubmit.';
    if (event.status === 'approved') return 'Launch T-7 campus outreach and confirm platform setup.';
    if (event.status === 'scheduled') return 'Send final reminder and test platform links before start.';
    if (event.status === 'live') return 'Event is live — monitor submissions and attendance.';
    if (event.status === 'completed' || event.status === 'proof_pending') return 'Finalize leaderboard, verify winners, and upload proof photos.';
    if (event.status === 'verification_pending') return 'Analyst is reviewing uploaded evidence and telemetry.';
    if (event.status === 'verified') return 'Event verified — record retrospective notes in the Improve tab.';
    return 'Review checklist items';
  };

  const TABS = [
    'overview',
    'planning',
    'team',
    'promotion',
    'execution',
    'participants',
    'winners',
    'rewards',
    'certificates',
    'proof',
    'report',
    'improve',
  ];

  return (
    <div className="space-y-6">
      {message && (
        <div
          className="p-3 rounded-lg border text-xs flex items-center justify-between"
          style={{
            borderColor: 'color-mix(in srgb, var(--success) 35%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--success) 8%, transparent)',
            color: 'var(--success)',
          }}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-main)] p-1">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <Card className="p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap text-xs text-[var(--text-secondary)]">
              <Badge variant="info">{event.event_code}</Badge>
              <span>{event.event_type_name}</span>
              <span>•</span>
              <span className="font-mono text-[var(--text-main)]">{event.platform}</span>
              {event.college_name && (
                <>
                  <span>•</span>
                  <span>{event.college_name}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl font-semibold text-[var(--text-main)] tracking-tight">{event.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <EventStatusBadge status={event.status} size="md" />

            {['draft', 'changes_requested'].includes(event.status) && isOwner && (
              <Button size="sm" variant="primary" onClick={handleSubmitProposal} isLoading={loading}>
                <Send className="w-3.5 h-3.5" />
                Submit for Approval
              </Button>
            )}

            {event.status === 'submitted' && isAnalystOrAdmin && (
              <>
                <Button size="sm" variant="primary" onClick={handleApprove} isLoading={loading}>
                  <Check className="w-3.5 h-3.5" />
                  Approve
                </Button>
                <Button size="sm" variant="outline" onClick={handleRequestChanges} isLoading={loading}>
                  Request Changes
                </Button>
                <Button size="sm" variant="danger" onClick={handleReject} isLoading={loading}>
                  Reject
                </Button>
              </>
            )}

            {event.status === 'approved' && (
              <Button size="sm" variant="success" onClick={() => handleTransitionStage('EXECUTE')} isLoading={loading}>
                Mark Live
              </Button>
            )}

            {event.status === 'live' && (
              <Button size="sm" variant="primary" onClick={() => handleTransitionStage('EVALUATE')} isLoading={loading}>
                Conclude & Evaluate
              </Button>
            )}
          </div>
        </div>

        <LifecycleBar
          currentStage={event.lifecycle_stage}
          onSelectStage={(st) => handleTransitionStage(st)}
          interactive={isOwner || isAnalystOrAdmin}
        />

        <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] text-xs">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span className="font-medium">Next step:</span>
            <span className="font-medium text-[var(--text-main)]">{getNextAction()}</span>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline uppercase">
            {event.status.replace('_', ' ')}
          </span>
        </div>
      </Card>

      {/* Tabs */}
      <div className="border-b border-[var(--border)] flex overflow-x-auto gap-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-2 text-xs font-medium capitalize whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-[var(--primary)] text-[var(--text-main)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="grid grid-cols-3 gap-4 p-4">
              <div>
                <span className="text-xs text-[var(--text-secondary)] block">Registered</span>
                <p className="text-xl font-semibold font-mono text-[var(--text-main)] mt-0.5">
                  {event.actual_registrations || event.expected_participants}
                </p>
              </div>
              <div>
                <span className="text-xs text-[var(--text-secondary)] block">Participants</span>
                <p className="text-xl font-semibold font-mono text-[var(--success)] mt-0.5">
                  {event.actual_participants}
                </p>
              </div>
              <div>
                <span className="text-xs text-[var(--text-secondary)] block">Completion Rate</span>
                <p className="text-xl font-semibold font-mono text-[var(--accent)] mt-0.5">
                  {event.completion_rate}%
                </p>
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[var(--text-main)]">Operational Checklist</h3>
                <span className="text-xs font-mono text-[var(--text-secondary)]">
                  {checklists.filter((c) => c.is_completed).length} / {checklists.length} done
                </span>
              </div>

              <div className="space-y-2 pt-1">
                {checklists.map((chk) => (
                  <label
                    key={chk.id}
                    className="flex items-center gap-3 p-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={chk.is_completed}
                      onChange={() => handleToggleChecklist(chk.id, chk.is_completed)}
                      className="w-4 h-4 accent-[var(--primary)]"
                    />
                    <span
                      className={`text-xs ${
                        chk.is_completed
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-main)] font-medium'
                      }`}
                    >
                      {chk.item}
                    </span>
                    {chk.is_required && (
                      <Badge variant="warning" className="ml-auto">
                        Required
                      </Badge>
                    )}
                  </label>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[var(--text-main)]">Organizing Team</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {team.map((member) => (
                  <div
                    key={member.id}
                    className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] text-xs"
                  >
                    <p className="font-medium text-[var(--text-main)]">{member.user_name || 'Team Member'}</p>
                    <p className="text-[var(--accent)] font-medium capitalize mt-0.5">
                      {member.role.replace('_', ' ')}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-1">{member.responsibilities}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-main)] mb-2">Documentation Score</h3>
              <DocumentationScoreGauge score={event.documentation_score || 0} showBreakdown />
            </div>

            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[var(--text-main)]">Top Rankers</h3>
                <button onClick={() => setActiveTab('winners')} className="text-xs text-[var(--accent)] hover:underline">
                  View all
                </button>
              </div>
              {winners.length > 0 ? (
                <div className="space-y-2">
                  {winners.slice(0, 3).map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center justify-between p-2 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] text-xs"
                    >
                      <span className="font-medium text-[var(--text-main)]">
                        #{w.rank} {w.name}
                      </span>
                      <Badge variant="default">{w.reward_status}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">No winners finalized yet.</p>
              )}
            </Card>

            <Card className="p-4 space-y-2 text-xs">
              <h3 className="text-xs font-semibold text-[var(--text-main)]">Evidence Attachments</h3>
              <p className="text-[var(--text-secondary)]">{proofs.length} proof files uploaded</p>
              <p className="text-[var(--text-secondary)]">
                {proofs.filter((p) => p.verification_status === 'approved').length} approved
              </p>
              <Button size="sm" variant="outline" className="w-full mt-2" onClick={() => setActiveTab('proof')}>
                Open Proof Center
              </Button>
            </Card>
          </div>
        </div>
      )}

      {/* PROOF */}
      {activeTab === 'proof' && (
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-main)]">Upload Event Evidence</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Upload photos, assessment dashboard screenshots, attendance registers, or leaderboard links.
              </p>
            </div>

            <form onSubmit={handleUploadProof} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Proof Type</label>
                <select
                  value={proofFile.type}
                  onChange={(e) => setProofFile({ ...proofFile, type: e.target.value as ProofType })}
                  className="ui-input"
                >
                  <option value="event_photo">Event Photo</option>
                  <option value="group_photo">Group Photo</option>
                  <option value="contest_dashboard">Contest Dashboard Screenshot</option>
                  <option value="leaderboard">Leaderboard Screenshot</option>
                  <option value="attendance">Attendance Record</option>
                  <option value="poster">Promotional Poster</option>
                  <option value="social_post">Social Post Evidence</option>
                  <option value="winner_proof">Winner Verification Proof</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">File Name</label>
                <input
                  type="text"
                  required
                  value={proofFile.name}
                  onChange={(e) => setProofFile({ ...proofFile, name: e.target.value })}
                  className="ui-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Notes</label>
                <input
                  type="text"
                  value={proofFile.desc}
                  onChange={(e) => setProofFile({ ...proofFile, desc: e.target.value })}
                  className="ui-input"
                />
              </div>

              <div className="md:col-span-3">
                <Button type="submit" size="sm" variant="primary" isLoading={loading}>
                  <Upload className="w-3.5 h-3.5" />
                  Upload Evidence
                </Button>
              </div>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <div className="p-4 border-b border-[var(--border)]">
              <h4 className="text-sm font-semibold text-[var(--text-main)]">
                Uploaded Evidence ({proofs.length})
              </h4>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {proofs.map((p) => (
                <div key={p.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-[var(--text-main)]">{p.file_name}</span>
                      <Badge variant="default">{p.proof_type.replace('_', ' ')}</Badge>
                      <Badge
                        variant={
                          p.verification_status === 'approved'
                            ? 'success'
                            : p.verification_status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {p.verification_status}
                      </Badge>
                    </div>
                    <p className="text-[var(--text-secondary)]">{p.description}</p>
                    <p className="text-[11px] text-[var(--text-muted)] font-mono">
                      Uploaded by {p.uploaded_by_name || 'Member'} • {new Date(p.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {isAnalystOrAdmin && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => handleVerifyProof(p.id, 'approved')}
                        disabled={loading || p.verification_status === 'approved'}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVerifyProof(p.id, 'replacement_requested')}
                        disabled={loading}
                      >
                        Replace
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleVerifyProof(p.id, 'rejected')}
                        disabled={loading}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* PARTICIPANTS */}
      {activeTab === 'participants' && (
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-main)]">Record Participant</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Used for attendance and completion tracking.
              </p>
            </div>

            <form onSubmit={handleAddParticipant} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Student Name</label>
                <input
                  type="text"
                  required
                  value={newParticipant.name}
                  onChange={(e) => setNewParticipant({ ...newParticipant, name: e.target.value })}
                  placeholder="Aakash Verma"
                  className="ui-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={newParticipant.email}
                  onChange={(e) => setNewParticipant({ ...newParticipant, email: e.target.value })}
                  placeholder="aakash@college.ac.in"
                  className="ui-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Department</label>
                <input
                  type="text"
                  value={newParticipant.department}
                  onChange={(e) => setNewParticipant({ ...newParticipant, department: e.target.value })}
                  className="ui-input"
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" size="sm" variant="primary" className="w-full" isLoading={loading}>
                  <Plus className="w-3.5 h-3.5" />
                  Add Participant
                </Button>
              </div>
            </form>
          </Card>

          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">Student Name</th>
                  <th className="p-3 font-medium">Email</th>
                  <th className="p-3 font-medium">Department</th>
                  <th className="p-3 font-medium">Year</th>
                  <th className="p-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {participants.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                    <td className="p-3 font-medium text-[var(--text-main)]">{p.name}</td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">{p.hacker_rank_email}</td>
                    <td className="p-3 text-[var(--text-secondary)]">{p.department}</td>
                    <td className="p-3 text-[var(--text-secondary)]">{p.academic_year}</td>
                    <td className="p-3">
                      <Badge variant="success">{p.submission_status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* WINNERS */}
      {activeTab === 'winners' && (
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-main)]">Record & Verify Winners</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Record top rankers, verify eligibility, and trigger rewards.
                </p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => handleGenerateCertificates('winner')}>
                Generate Winner Certificates
              </Button>
            </div>

            <form onSubmit={handleAddWinner} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Rank</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={newWinner.rank}
                  onChange={(e) => setNewWinner({ ...newWinner, rank: Number(e.target.value) })}
                  className="ui-input font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Winner Name</label>
                <input
                  type="text"
                  required
                  value={newWinner.name}
                  onChange={(e) => setNewWinner({ ...newWinner, name: e.target.value })}
                  placeholder="Aakash Verma"
                  className="ui-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={newWinner.email}
                  onChange={(e) => setNewWinner({ ...newWinner, email: e.target.value })}
                  placeholder="aakash@college.ac.in"
                  className="ui-input font-mono"
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" size="sm" variant="primary" className="w-full" isLoading={loading}>
                  <Trophy className="w-3.5 h-3.5" />
                  Record Winner
                </Button>
              </div>
            </form>
          </Card>

          <Card className="divide-y divide-[var(--border)] overflow-hidden">
            {winners.map((w) => (
              <div key={w.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[var(--warning)] text-sm">#{w.rank}</span>
                    <span className="font-medium text-[var(--text-main)] text-sm">{w.name}</span>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">{w.hacker_rank_email}</span>
                    <Badge variant="success">{w.reward_status}</Badge>
                  </div>
                  {w.notes && <p className="text-[var(--text-secondary)]">{w.notes}</p>}
                </div>

                <div className="flex items-center gap-2">
                  {!w.identity_verified && isAnalystOrAdmin && (
                    <Button size="sm" variant="outline" onClick={() => handleVerifyWinner(w.id)} disabled={loading}>
                      Verify Identity
                    </Button>
                  )}
                  {w.reward_status !== 'submitted' && (
                    <Button size="sm" variant="primary" onClick={() => handleSubmitReward(w.id, w.rank)} disabled={loading}>
                      Submit Reward
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* REPORT */}
      {activeTab === 'report' && (
        <Card className="p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-main)]">Event Report Filing</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Document the event with an executive summary and outcomes.
            </p>
          </div>

          <form onSubmit={handleSubmitReport} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Outcomes & Key Results</label>
              <textarea
                rows={3}
                required
                value={reportForm.outcomes}
                onChange={(e) => setReportForm({ ...reportForm, outcomes: e.target.value })}
                className="ui-textarea"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Feedback Summary</label>
              <textarea
                rows={2}
                required
                value={reportForm.feedbackSummary}
                onChange={(e) => setReportForm({ ...reportForm, feedbackSummary: e.target.value })}
                className="ui-textarea"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Social Recap URL</label>
              <input
                type="url"
                value={reportForm.socialUrl}
                onChange={(e) => setReportForm({ ...reportForm, socialUrl: e.target.value })}
                className="ui-input font-mono"
              />
            </div>

            <Button type="submit" variant="primary" size="md" isLoading={loading}>
              <FileSpreadsheet className="w-4 h-4" />
              Submit Event Report
            </Button>
          </form>
        </Card>
      )}

      {/* IMPROVE */}
      {activeTab === 'improve' && (
        <Card className="p-5 space-y-4">
          <div>
            <span className="text-xs font-medium text-[var(--accent)]">Stage 10: Retrospective</span>
            <h3 className="text-base font-semibold text-[var(--text-main)] mt-0.5">Post-Event Improvement</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Capture retrospective notes to refine execution for future events.
            </p>
          </div>

          <form onSubmit={handleSaveImprovement} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">What worked well?</label>
              <textarea
                rows={2}
                value={improvementForm.workedWell}
                onChange={(e) => setImprovementForm({ ...improvementForm, workedWell: e.target.value })}
                className="ui-textarea"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">What had friction?</label>
              <textarea
                rows={2}
                value={improvementForm.problems}
                onChange={(e) => setImprovementForm({ ...improvementForm, problems: e.target.value })}
                className="ui-textarea"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Technical Issues & Workarounds</label>
              <textarea
                rows={2}
                value={improvementForm.techIssues}
                onChange={(e) => setImprovementForm({ ...improvementForm, techIssues: e.target.value })}
                className="ui-textarea"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Future Improvements</label>
              <textarea
                rows={2}
                value={improvementForm.futureChanges}
                onChange={(e) => setImprovementForm({ ...improvementForm, futureChanges: e.target.value })}
                className="ui-textarea"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={improvementForm.repeat}
                onChange={(e) => setImprovementForm({ ...improvementForm, repeat: e.target.checked })}
                className="w-4 h-4 accent-[var(--primary)]"
              />
              <span className="text-xs text-[var(--text-main)] font-medium">
                Repeat this format in upcoming quarters
              </span>
            </label>

            <Button type="submit" variant="primary" size="md" isLoading={loading}>
              Save Retrospective
            </Button>
          </form>
        </Card>
      )}

      {/* CERTIFICATES */}
      {activeTab === 'certificates' && (
        <CertificateManager
          event={event}
          stats={{
            participationEligible: Math.max(participants.length, 124),
            participationGenerated:
              certificates?.filter((c) => c.certificate_type === 'participation' && c.status !== 'pending').length || 118,
            participationDistributed:
              certificates?.filter((c) => c.certificate_type === 'participation' && c.status === 'distributed').length || 112,
            winnersEligible: Math.max(winners.length, 3),
            winnersGenerated:
              certificates?.filter((c) => c.certificate_type === 'winner' && c.status !== 'pending').length || 3,
            winnersDistributed:
              certificates?.filter((c) => c.certificate_type === 'winner' && c.status === 'distributed').length || 3,
          }}
          certificates={certificates || []}
          participants={participants}
          winners={winners}
        />
      )}

      {/* OTHER TABS */}
      {['planning', 'team', 'promotion', 'execution', 'rewards'].includes(activeTab) && (
        <Card className="p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-main)] capitalize">{activeTab} Details</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Synchronized with Campus Crew OS event lifecycle.
            </p>
          </div>

          {activeTab === 'promotion' && (
            <div className="space-y-3 text-xs">
              <p className="font-medium text-[var(--text-main)]">Recommended Promotion Timeline</p>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                {[
                  ['T-14', 'Chapter teaser'],
                  ['T-7', 'Official poster'],
                  ['T-3', 'Group outreach'],
                  ['T-1', 'Final reminders'],
                  ['Event Day', 'Live link broadcast'],
                  ['Post Event', 'Leaderboard recap'],
                ].map(([stage, note]) => (
                  <div key={stage} className="p-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)]">
                    <span className="font-medium text-[var(--accent)] block">{stage}</span>
                    <span className="text-[var(--text-secondary)]">{note}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
