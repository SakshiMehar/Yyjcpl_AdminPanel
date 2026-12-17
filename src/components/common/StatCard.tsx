import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';
import type { Tone } from '@/utils/status';

const ICON_TONE: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-600',
  info: 'bg-sky-50 text-sky-600',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  danger: 'bg-red-50 text-red-600',
  violet: 'bg-violet-50 text-violet-600',
  neutral: 'bg-slate-100 text-slate-600',
};

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: Tone;
  /** % change vs previous period */
  trend?: number;
  trendLabel?: string;
  hint?: string;
  to?: string;
  loading?: boolean;
}

export function StatCard({ label, value, icon: Icon, tone = 'brand', trend, trendLabel = 'vs last month', hint, to, loading }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', ICON_TONE[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      {loading ? (
        <div className="mt-2 h-8 w-24 animate-pulse rounded bg-slate-100" />
      ) : (
        <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]">
          {typeof value === 'number' ? formatNumber(value) : value}
        </p>
      )}
      <div className="mt-2 flex min-h-5 items-center gap-1.5 text-xs">
        {trend !== undefined && !loading ? (
          <>
            <span className={cn('inline-flex items-center font-semibold', trend >= 0 ? 'text-emerald-600' : 'text-red-600')}>
              {trend >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {Math.abs(trend)}%
            </span>
            <span className="text-slate-500">{trendLabel}</span>
          </>
        ) : hint ? (
          <span className="text-slate-500">{hint}</span>
        ) : null}
      </div>
    </>
  );

  const className = 'card block p-4 sm:p-5';
  return to ? (
    <Link to={to} className={cn(className, 'transition-all duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_12px_28px_-12px_rgba(255,138,0,0.35)] active:translate-y-0')} aria-label={`${label}: ${value}`}>
      {body}
    </Link>
  ) : (
    <div className={cn(className, 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-pop')}>{body}</div>
  );
}
