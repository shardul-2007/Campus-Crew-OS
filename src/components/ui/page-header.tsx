import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumb?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, breadcrumb, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
      <div className="space-y-1">
        {breadcrumb && (
          <p className="text-xs font-medium text-[var(--text-secondary)]">{breadcrumb}</p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-main)]">{title}</h1>
        {description && (
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
