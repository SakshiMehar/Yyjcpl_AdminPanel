import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { NamedValue } from '@/types';
import { formatCompact, formatNumber } from '@/utils/format';
import { ChartTooltip } from './ChartTooltip';
import { CHART, seriesColor } from './palette';

interface DonutChartProps {
  data: NamedValue[];
  /** Maps a raw name (e.g. "APPLIED") to a display label. */
  labelFor?: (name: string) => string;
  centerLabel?: string;
}

/**
 * Part-of-whole donut with a total in the centre and a labelled legend that
 * lists every value and share – identity never depends on colour alone.
 */
export function DonutChart({ data, labelFor = n => n, centerLabel = 'Total' }: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const rows = data.map((d, i) => ({ ...d, label: labelFor(d.name), color: seriesColor(i) }));

  return (
    <div className="flex flex-col gap-5">
      <div className="relative mx-auto h-40 w-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              {rows.map(r => (
                <filter key={r.name} id={`donut-shadow-${r.name}`} x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor={r.color} floodOpacity="0.38" />
                </filter>
              ))}
            </defs>
            <Pie
              data={rows}
              dataKey="value"
              nameKey="label"
              innerRadius="66%"
              outerRadius="100%"
              paddingAngle={1.5}
              stroke={CHART.surface}
              strokeWidth={3}
              startAngle={90}
              endAngle={-270}
              isAnimationActive={false}
            >
              {rows.map(r => (
                <Cell key={r.name} fill={r.color} fillOpacity={0.82} style={{ filter: `url(#donut-shadow-${r.name})` }} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-semibold text-slate-900">{formatCompact(total)}</span>
          <span className="text-xs text-slate-500">{centerLabel}</span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2.5">
        {rows.map(r => (
          <li key={r.name} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: r.color }} aria-hidden />
              <span className="truncate">{r.label}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              <span className="font-semibold text-slate-900">{formatNumber(r.value)}</span>
              <span className="ml-1.5 text-xs text-slate-400">{total ? Math.round((r.value / total) * 100) : 0}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
