import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/common/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/common/States';
import type { ApiError } from '@/types';
import { cn } from '@/utils/cn';
import { formatCompact, formatNumber } from '@/utils/format';
import { CHART } from './palette';

export interface CategoryBar {
  label: string;
  value: number;
  /** Bar colour (hex). */
  color: string;
}

interface CategoryBarChartProps {
  title: string;
  /** Small total shown on the right of the header, e.g. "145 total". */
  meta?: string;
  bars: CategoryBar[];
  loading?: boolean;
  error?: ApiError;
  onRetry?: () => void;
  height?: number;
  className?: string;
}

function BarTooltip({ active, payload }: { active?: boolean; payload?: { payload: CategoryBar }[] }) {
  if (!active || !payload?.length) return null;
  const bar = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-pop">
      <span className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: bar.color }} aria-hidden />
        <span className="text-slate-600">{bar.label}</span>
        <span className="ml-2 font-semibold tabular-nums text-slate-900">{formatNumber(bar.value)}</span>
      </span>
    </div>
  );
}

/**
 * One bar per category (e.g. Job Seekers vs Recruiters) with the value printed on
 * each bar. Header style: accent bar + uppercase title, as on the dashboard.
 */
export function CategoryBarChart({ title, meta, bars, loading, error, onRetry, height = 260, className }: CategoryBarChartProps) {
  let body: React.ReactNode;
  if (error && !bars.length) body = <ErrorState message={error.message} onRetry={onRetry} className="py-8" />;
  else if (loading) body = <Skeleton className="h-full w-full rounded-lg" />;
  else if (!bars.length) body = <EmptyState title="No data yet" className="py-8" />;
  else
    body = (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={bars} margin={{ top: 24, right: 8, left: -8, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke={CHART.grid} strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: CHART.axis }} tick={{ fill: CHART.text, fontSize: 12 }} interval={0} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: CHART.text, fontSize: 12 }} tickFormatter={v => formatCompact(Number(v))} width={48} allowDecimals={false} />
          <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgb(148 163 184 / 0.12)' }} />
          <Bar dataKey="value" name={title} radius={[6, 6, 0, 0]} maxBarSize={88} isAnimationActive={false}>
            {bars.map(b => (
              <Cell key={b.label} fill={b.color} />
            ))}
            <LabelList dataKey="value" position="top" formatter={(v: number) => formatNumber(v)} style={{ fill: '#334155', fontSize: 12, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );

  return (
    <Card className={cn('flex min-w-0 flex-col', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <h3 className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wide text-slate-900">
          <span className="h-4 w-1 rounded-full bg-brand-500" aria-hidden />
          {title}
        </h3>
        {meta && !loading && <span className="text-xs font-medium text-slate-500">{meta}</span>}
      </div>
      <div className="min-w-0 p-4 sm:p-5" style={{ height: height + 40 }}>
        {body}
      </div>
    </Card>
  );
}
