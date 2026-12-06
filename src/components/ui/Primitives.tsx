import React from 'react';
import { cn } from '@/lib/utils';

export function Card({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 shadow-sm transition-colors',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode;
  variant?: 'default' | 'terracotta' | 'olive' | 'navy' | 'ochre';
  className?: string;
}) {
  const styles = {
    default: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
    terracotta: 'bg-terracotta-100 text-terracotta-600 dark:bg-terracotta-500/20 dark:text-terracotta-100',
    olive: 'bg-olive-100 text-olive-600 dark:bg-olive-500/20 dark:text-olive-100',
    navy: 'bg-navy-100 text-navy-800 dark:bg-navy-700/60 dark:text-ivory-100',
    ochre: 'bg-ochre-100 text-amber-800 dark:bg-ochre-500/20 dark:text-ochre-100',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-terracotta-500 text-white hover:bg-terracotta-600 shadow-sm',
    secondary: 'bg-olive-500 text-white hover:bg-olive-600 shadow-sm',
    outline: 'border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
    ghost: 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta-500 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = 'terracotta',
  className,
}: {
  value: number;
  max?: number;
  color?: 'terracotta' | 'olive' | 'navy' | 'ochre';
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, (value / Math.max(1, max)) * 100));
  const colors = {
    terracotta: 'bg-terracotta-500',
    olive: 'bg-olive-500',
    navy: 'bg-navy-700 dark:bg-sky-400',
    ochre: 'bg-ochre-500',
  };
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-500', colors[color])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
