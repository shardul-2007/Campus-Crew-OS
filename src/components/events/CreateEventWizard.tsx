'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { Badge } from '@/components/ui/badge';
import { createEventAction } from '@/lib/actions/events';
import {
  Code2,
  Terminal,
  HelpCircle,
  Bug,
  Laptop,
  BookOpen,
  MessageSquare,
  Users,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  Info,
  Check,
} from 'lucide-react';

const EVENT_FORMATS = [
  { id: 'type-1', name: 'Coding Contest', slug: 'coding_contest', icon: Code2, desc: 'Timed algorithmic challenges and problem solving.' },
  { id: 'type-2', name: 'DSA Assessment', slug: 'dsa_test', icon: Terminal, desc: 'Diagnostic testing of foundational data structures.' },
  { id: 'type-3', name: 'MCQ Skill Challenge', slug: 'mcq_test', icon: HelpCircle, desc: 'CS fundamentals and speed trivia.' },
  { id: 'type-4', name: 'Debugging Test', slug: 'debugging_test', icon: Bug, desc: 'Detecting and fixing bugs in existing codebases.' },
  { id: 'type-6', name: 'Hackathon', slug: 'hackathon', icon: Laptop, desc: 'Collaborative development marathon.' },
  { id: 'type-8', name: 'Technical Workshop', slug: 'workshop', icon: BookOpen, desc: 'Hands-on guided programming session.' },
  { id: 'type-10', name: 'Tech Talk', slug: 'tech_talk', icon: MessageSquare, desc: 'Expert speaker session and architecture insights.' },
  { id: 'type-13', name: 'Community Meetup', slug: 'community_meetup', icon: Users, desc: 'Informal student gathering and peer networking.' },
];

export function CreateEventWizard() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    event_type_id: 'type-1',
    title: '',
    objective: '',
    description: '',
    mode: 'online' as 'online' | 'offline' | 'hybrid',
    venue: '',
    expected_participants: 60,
    start_date: '2026-10-25T14:00',
    end_date: '2026-10-25T17:00',
    platform: 'HRW' as 'HRW' | 'HRC' | 'Other',
    registration_url: '',
    event_url: '',
    difficulty: 'Intermediate',
    duration_minutes: 120,
    question_count: 4,
    tech_lead_assigned: true,
    marketing_lead_assigned: true,
    channels: ['linkedin', 'whatsapp', 'college_groups'],
  });

  useEffect(() => {
    const saved = localStorage.getItem('campus_crew_event_draft');
    if (saved) {
      try {
        setFormData((prev) => ({ ...prev, ...JSON.parse(saved) }));
      } catch {}
    }
  }, []);

  const updateField = (field: string, val: unknown) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: val };
      localStorage.setItem('campus_crew_event_draft', JSON.stringify(next));
      return next;
    });
  };

  const handleNext = () => {
    setError(null);
    if (currentStep === 2 && !formData.title.trim()) {
      setError('Please provide an event title before proceeding.');
      return;
    }
    if (currentStep < 9) setCurrentStep(currentStep + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await createEventAction({
        title: formData.title || 'Untitled Campus Event',
        event_type_id: formData.event_type_id,
        objective: formData.objective || 'Promote student coding proficiency on campus.',
        description: formData.description || 'Structured campus chapter activity.',
        mode: formData.mode,
        venue: formData.venue,
        start_date: new Date(formData.start_date).toISOString(),
        end_date: new Date(formData.end_date).toISOString(),
        platform: formData.platform,
        expected_participants: Number(formData.expected_participants) || 50,
        registration_url: formData.registration_url,
        event_url: formData.event_url,
        contest_details: {
          difficulty: formData.difficulty as 'Beginner' | 'Intermediate' | 'Advanced' | 'Mixed',
          duration_minutes: Number(formData.duration_minutes),
          question_count: Number(formData.question_count),
          contest_url: formData.event_url,
        },
      });

      if (res.success && res.event) {
        localStorage.removeItem('campus_crew_event_draft');
        router.push(`/events/${res.event.event_code}`);
      } else {
        setError(res.error || 'Failed to create event proposal');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Submission error');
    } finally {
      setLoading(false);
    }
  };

  const STEPS = [
    'Format',
    'Details',
    'Audience',
    'Schedule',
    'Config',
    'Team',
    'Promotion',
    'Review',
    'Submit',
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        breadcrumb="Events / New Proposal"
        title="Create Event Proposal"
        description="Step-by-step proposal workflow with automatic lifecycle setup."
        actions={
          <Button variant="outline" size="sm" onClick={() => router.push('/events')}>
            Cancel
          </Button>
        }
      />

      <Card className="p-3 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[640px] gap-2 text-xs">
          {STEPS.map((sName, idx) => {
            const stepNum = idx + 1;
            const isDone = stepNum < currentStep;
            const isCurrent = stepNum === currentStep;
            return (
              <button
                key={sName}
                type="button"
                onClick={() => stepNum <= currentStep && setCurrentStep(stepNum)}
                className="flex items-center gap-1.5 text-left"
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-medium text-[11px] border ${
                    isCurrent
                      ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                      : isDone
                      ? 'bg-[var(--bg-subtle)] text-[var(--success)] border-[var(--border)]'
                      : 'bg-[var(--bg-page)] text-[var(--text-muted)] border-[var(--border)]'
                  }`}
                >
                  {isDone ? <Check className="w-3 h-3" /> : stepNum}
                </span>
                <span
                  className={`font-medium ${
                    isCurrent
                      ? 'text-[var(--text-main)]'
                      : isDone
                      ? 'text-[var(--success)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {sName}
                </span>
                {idx < STEPS.length - 1 && <span className="text-[var(--border-strong)] ml-1">/</span>}
              </button>
            );
          })}
        </div>
      </Card>

      {error && (
        <div
          className="p-3 rounded-lg border text-xs flex items-center gap-2"
          style={{
            borderColor: 'color-mix(in srgb, var(--danger) 35%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--danger) 8%, transparent)',
            color: 'var(--danger)',
          }}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Card className="p-6">
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Step 1: Choose Event Format</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Select an authorized campus format. Coding contests fulfill monthly chapter benchmarks.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {EVENT_FORMATS.map((fmt) => {
                const Icon = fmt.icon;
                const selected = formData.event_type_id === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => updateField('event_type_id', fmt.id)}
                    className={`p-3.5 rounded-lg border text-left transition-colors flex items-start gap-3 ${
                      selected
                        ? 'bg-[var(--bg-subtle)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-md shrink-0 ${
                        selected
                          ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-[var(--text-main)]">{fmt.name}</h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">{fmt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Step 2: Basic Event Information</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Set clear objectives so reviewers understand your goals.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Event Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. CodeRush 2026: Campus Algo Challenge"
                className="ui-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Primary Objective</label>
              <input
                type="text"
                value={formData.objective}
                onChange={(e) => updateField('objective', e.target.value)}
                placeholder="e.g. Diagnostic testing of 2nd & 3rd year students in Tree & Graph algorithms."
                className="ui-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Detailed Description</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Outline the schedule, target concepts, and problem curation strategy..."
                className="ui-textarea"
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Step 3: Audience & Mode</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Define expected participant turnout and event setting.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Delivery Mode</label>
                <select
                  value={formData.mode}
                  onChange={(e) => updateField('mode', e.target.value)}
                  className="ui-input"
                >
                  <option value="online">Online (Virtual test)</option>
                  <option value="offline">Offline (In-person Campus Lab)</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Expected Participants</label>
                <input
                  type="number"
                  min="10"
                  value={formData.expected_participants}
                  onChange={(e) => updateField('expected_participants', Number(e.target.value))}
                  className="ui-input"
                />
                <span className="text-[11px] text-[var(--text-muted)] mt-1 block">
                  Threshold: 50+ participants required for official tier rewards.
                </span>
              </div>
            </div>

            {formData.mode !== 'online' && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Physical Venue</label>
                <input
                  type="text"
                  value={formData.venue}
                  onChange={(e) => updateField('venue', e.target.value)}
                  placeholder="e.g. Computer Science Department Lab 3"
                  className="ui-input"
                />
              </div>
            )}
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Step 4: Platform Selection & Dates</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Select the assessment platform and schedule.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] text-xs text-[var(--text-secondary)] space-y-1">
              <div className="flex items-center gap-1.5 text-[var(--text-main)] font-medium">
                <Info className="w-4 h-4 text-[var(--accent)]" />
                <span>Platform Guidance</span>
              </div>
              <p><strong>HRW (HackerRank Work):</strong> Primary assessment engine for technical campus contests.</p>
              <p><strong>HRC (HackerRank Community):</strong> Alternative contest environment.</p>
              <p><strong>Other:</strong> Approved campus workshop or seminar platform.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Contest Platform</label>
                <select
                  value={formData.platform}
                  onChange={(e) => updateField('platform', e.target.value)}
                  className="ui-input font-mono"
                >
                  <option value="HRW">HRW (Primary Assessment)</option>
                  <option value="HRC">HRC (Community Fallback)</option>
                  <option value="Other">Other Approved Platform</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Start Date & Time</label>
                <input
                  type="datetime-local"
                  value={formData.start_date}
                  onChange={(e) => updateField('start_date', e.target.value)}
                  className="ui-input font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Platform Contest Link</label>
              <input
                type="url"
                value={formData.event_url}
                onChange={(e) => updateField('event_url', e.target.value)}
                placeholder="https://hrw.hackerrank.com/tests/your-test-id"
                className="ui-input font-mono"
              />
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Step 5: Event-Specific Configuration</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Configure question complexity and timed parameters.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Difficulty</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => updateField('difficulty', e.target.value)}
                  className="ui-input"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Duration (Min)</label>
                <input
                  type="number"
                  value={formData.duration_minutes}
                  onChange={(e) => updateField('duration_minutes', e.target.value)}
                  className="ui-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Questions</label>
                <input
                  type="number"
                  value={formData.question_count}
                  onChange={(e) => updateField('question_count', e.target.value)}
                  className="ui-input"
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 6 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Step 6: Assign Organizing Team</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Assign leads for reliable event execution.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[var(--text-main)]">Campus Crew Lead</p>
                  <p className="text-xs text-[var(--text-secondary)]">Overall coordination & proposal submission</p>
                </div>
                <Badge variant="success">Assigned (You)</Badge>
              </div>

              <label className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-[var(--text-main)]">Technical Lead</p>
                  <p className="text-xs text-[var(--text-secondary)]">Question testing, edge cases, problem proofing</p>
                </div>
                <input
                  type="checkbox"
                  checked={formData.tech_lead_assigned}
                  onChange={(e) => updateField('tech_lead_assigned', e.target.checked)}
                  className="w-4 h-4 accent-[var(--primary)]"
                />
              </label>

              <label className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-[var(--text-main)]">Outreach & Marketing Lead</p>
                  <p className="text-xs text-[var(--text-secondary)]">Campus broadcasts, posters, classroom visits</p>
                </div>
                <input
                  type="checkbox"
                  checked={formData.marketing_lead_assigned}
                  onChange={(e) => updateField('marketing_lead_assigned', e.target.checked)}
                  className="w-4 h-4 accent-[var(--primary)]"
                />
              </label>
            </div>
          </div>
        )}

        {currentStep === 7 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Step 7: Promotion Schedule</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Structured rollout milestones: T-14, T-7, T-3, T-1, Event Day, and Post-Event.
              </p>
            </div>

            <div className="space-y-2 pt-1 text-xs text-[var(--text-main)]">
              <p className="font-medium text-[var(--text-secondary)]">Planned Channels</p>
              {['LinkedIn Announcements', 'WhatsApp Chapter Groups', 'Classroom Flyers', 'College Notice Board'].map((ch) => (
                <div key={ch} className="flex items-center gap-2 p-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)]">
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                  <span>{ch}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentStep === 8 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">Step 8: Review Event Proposal</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Verify your information before submitting to the approval queue.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] divide-y divide-[var(--border)] text-xs">
              <div className="grid grid-cols-2 gap-2 py-2 first:pt-0">
                <span className="text-[var(--text-secondary)]">Title</span>
                <span className="font-medium text-[var(--text-main)]">{formData.title || 'Untitled Event'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 py-2">
                <span className="text-[var(--text-secondary)]">Platform</span>
                <span className="font-mono font-medium text-[var(--text-main)]">{formData.platform}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 py-2">
                <span className="text-[var(--text-secondary)]">Mode</span>
                <span className="capitalize text-[var(--text-main)]">{formData.mode}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 py-2">
                <span className="text-[var(--text-secondary)]">Expected Turnout</span>
                <span className="font-medium text-[var(--text-main)]">{formData.expected_participants} students</span>
              </div>
              <div className="grid grid-cols-2 gap-2 py-2 last:pb-0">
                <span className="text-[var(--text-secondary)]">Start Date</span>
                <span className="font-mono text-[var(--text-main)]">{formData.start_date.replace('T', ' ')}</span>
              </div>
            </div>
          </div>
        )}

        {currentStep === 9 && (
          <div className="text-center py-6 space-y-3">
            <div
              className="w-10 h-10 rounded-lg border flex items-center justify-center mx-auto"
              style={{
                borderColor: 'color-mix(in srgb, var(--success) 30%, transparent)',
                backgroundColor: 'color-mix(in srgb, var(--success) 10%, transparent)',
                color: 'var(--success)',
              }}
            >
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-[var(--text-main)]">Ready to Submit Proposal</h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              Submitting initializes the 10-stage lifecycle, assigns the operational checklist, and notifies the review queue.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-5 mt-6 border-t border-[var(--border)]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrev}
            disabled={currentStep === 1 || loading}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Button>

          {currentStep < 9 ? (
            <Button type="button" variant="primary" size="sm" onClick={handleNext}>
              Next Step
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <Button type="button" variant="primary" size="md" onClick={handleSubmit} isLoading={loading}>
              Submit Proposal
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
