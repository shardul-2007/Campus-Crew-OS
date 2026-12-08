'use client';

import React from 'react';
import { LifecycleStage } from '@/types/database';
import { Check } from 'lucide-react';

interface Props {
  currentStage: LifecycleStage;
  onSelectStage?: (stage: LifecycleStage) => void;
  interactive?: boolean;
}

const ORDERED_STAGES: { stage: LifecycleStage; label: string; desc: string }[] = [
  { stage: 'IDEA', label: 'IDEA', desc: 'Concept, format, problem definition' },
  { stage: 'PLAN', label: 'PLAN', desc: 'Proposal submission, dates, approval' },
  { stage: 'BUILD', label: 'BUILD', desc: 'Platform configuration' },
  { stage: 'TEST', label: 'TEST', desc: 'Validation & verification' },
  { stage: 'PROMOTE', label: 'PROMOTE', desc: 'Promotion schedule' },
  { stage: 'EXECUTE', label: 'EXECUTE', desc: 'Live event monitoring' },
  { stage: 'EVALUATE', label: 'EVALUATE', desc: 'Submissions & participants' },
  { stage: 'REWARD', label: 'REWARD', desc: 'Verify winners, issue rewards' },
  { stage: 'DOCUMENT', label: 'DOCUMENT', desc: 'Upload proof, certificates, report' },
  { stage: 'IMPROVE', label: 'IMPROVE', desc: 'Post-event retrospective' },
];

export function LifecycleBar({ currentStage, onSelectStage, interactive = false }: Props) {
  const currentIndex = ORDERED_STAGES.findIndex((s) => s.stage === currentStage);

  return (
    <div className="w-full bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-3 md:p-4">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          Operational Lifecycle
        </span>
        <span className="text-xs font-mono text-[var(--text-main)]">
          Stage {currentIndex + 1} of 10 · <strong>{currentStage}</strong>
        </span>
      </div>

      <div className="grid grid-cols-5 md:grid-cols-10 gap-1.5">
        {ORDERED_STAGES.map((st, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <button
              key={st.stage}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onSelectStage?.(st.stage)}
              title={`${st.stage}: ${st.desc}`}
              className={`flex flex-col items-center justify-center p-2 rounded-md border text-center transition-colors ${
                isDone
                  ? 'bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success)]'
                  : isCurrent
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-transparent'
                  : 'bg-[var(--bg-page)] border-[var(--border)] text-[var(--text-secondary)]'
              } ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <div className="flex items-center justify-center w-4 h-4 mb-1 text-[10px] font-semibold">
                {isDone ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-tight">
                {st.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
