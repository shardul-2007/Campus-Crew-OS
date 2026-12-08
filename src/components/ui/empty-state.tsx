import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-8 text-center flex flex-col items-center justify-center gap-2">
      {Icon && (
        <div className="w-10 h-10 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] mb-1">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[var(--text-main)]">{title}</h3>
      <p className="text-xs text-[var(--text-secondary)] max-w-sm">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
