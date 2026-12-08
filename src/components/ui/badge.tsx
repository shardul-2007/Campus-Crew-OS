import React from 'react';
import { cn } from './button';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline' | 'purple';
  size?: 'sm' | 'md';
}

export function Badge({ className, variant = 'default', size = 'md', children, ...props }: BadgeProps) {
  const variants = {
    default: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border)]',
    success: 'bg-[var(--success-bg)] text-[var(--success)] border border-[var(--success-border)]',
    warning: 'bg-[var(--warning-bg)] text-[var(--warning)] border border-[var(--warning-border)]',
    danger: 'bg-[var(--danger-bg)] text-[var(--danger)] border border-[var(--danger-border)]',
    info: 'bg-[var(--info-bg)] text-[var(--accent)] border border-[var(--info-border)]',
    purple: 'bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-strong)]',
    outline: 'bg-transparent text-[var(--text-secondary)] border border-[var(--border)]',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 rounded font-medium',
    md: 'text-xs px-2.5 py-0.5 rounded-md font-medium',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 leading-tight whitespace-nowrap',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
