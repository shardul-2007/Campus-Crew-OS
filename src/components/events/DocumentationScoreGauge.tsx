import React from 'react';

interface Props {
  score: number;
  showBreakdown?: boolean;
}

export function DocumentationScoreGauge({ score, showBreakdown = false }: Props) {
  const normalized = Math.min(Math.max(score || 0, 0), 100);
  const barColor =
    normalized >= 80 ? 'bg-[var(--success)]' : normalized >= 50 ? 'bg-[var(--warning)]' : 'bg-[var(--danger)]';
  const textColor =
    normalized >= 80 ? 'text-[var(--success)]' : normalized >= 50 ? 'text-[var(--warning)]' : 'text-[var(--danger)]';

  return (
    <div className="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-[var(--text-main)]">
          Documentation completeness
        </span>
        <span className={`text-sm font-semibold font-mono ${textColor}`}>
          {normalized}%
        </span>
      </div>

      <div className="w-full bg-[var(--bg-subtle)] h-1.5 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${normalized}%` }} />
      </div>

      <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
        Target: 80%+ for verification
      </p>

      {showBreakdown && (
        <div className="mt-3 pt-3 border-t border-[var(--border)] grid grid-cols-2 gap-1.5 text-[11px] text-[var(--text-secondary)]">
          <div>Event report: <span className="font-medium text-[var(--text-main)]">20%</span></div>
          <div>Proof photos: <span className="font-medium text-[var(--text-main)]">15%</span></div>
          <div>Participant data: <span className="font-medium text-[var(--text-main)]">15%</span></div>
          <div>Winner details: <span className="font-medium text-[var(--text-main)]">10%</span></div>
          <div>Certificates: <span className="font-medium text-[var(--text-main)]">10%</span></div>
          <div>Promotion: <span className="font-medium text-[var(--text-main)]">10%</span></div>
        </div>
      )}
    </div>
  );
}
