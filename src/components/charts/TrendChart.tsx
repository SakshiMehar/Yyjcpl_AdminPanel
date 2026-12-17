import { Fragment } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompact } from '@/utils/format';
import { ChartLegend, ChartTooltip } from './ChartTooltip';
import { CHART, seriesColor } from './palette';

export interface SeriesDef {
  key: string;
  name: string;
}

interface TrendChartProps {
  data: Record<string, string | number>[];
  series: SeriesDef[];
  /** Key in each data row holding the x-axis label. */
  xKey?: string;
  type?: 'area' | 'bar';
  stacked?: boolean;
}

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: CHART.text, fontSize: 12 },
} as const;

/**
 * Time-series chart (area or bar) with one shared y-axis, recessive grid,
 * HTML legend for ≥ 2 series and a hover tooltip.
 */
export function TrendChart({ data, series, xKey = 'label', type = 'area', stacked }: TrendChartProps) {
  const legend = series.map((s, i) => ({ name: s.name, color: seriesColor(i) }));
  const hasLegend = series.length > 1;

  return (
    <div className="flex h-full w-full flex-col">
      <ChartLegend items={legend} />
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'area' ? (
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <defs>
                {series.map((s, i) => (
                  <Fragment key={s.key}>
                    <linearGradient id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={seriesColor(i)} stopOpacity={0.32} />
                      <stop offset="55%" stopColor={seriesColor(i)} stopOpacity={0.12} />
                      <stop offset="100%" stopColor={seriesColor(i)} stopOpacity={0.015} />
                    </linearGradient>
                    <filter id={`glow-${s.key}`} x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feColorMatrix in="blur" type="saturate" values="1.4" result="tint" />
                      <feMerge><feMergeNode in="tint" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                  </Fragment>
                ))}
              </defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey={xKey} {...axisProps} minTickGap={16} />
              <YAxis {...axisProps} tickFormatter={v => formatCompact(Number(v))} width={52} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART.axis, strokeDasharray: '4 4' }} />
              {series.map((s, i) => (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.name}
                  stackId={stacked ? 'a' : undefined}
                  stroke={seriesColor(i)}
                  strokeWidth={2.5}
                  style={{ filter: `url(#glow-${s.key})` }}
                  fill={`url(#fill-${s.key})`}
                  activeDot={{ r: 4.5, strokeWidth: 2, stroke: CHART.surface }}
                  dot={false}
                />
              ))}
            </AreaChart>
          ) : (
            <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barGap={2} barCategoryGap="24%">
              <defs>
                {series.map((s, i) => (
                  <filter key={s.key} id={`bar-shadow-${s.key}`} x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor={seriesColor(i)} floodOpacity="0.32" />
                  </filter>
                ))}
              </defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey={xKey} {...axisProps} minTickGap={8} />
              <YAxis {...axisProps} tickFormatter={v => formatCompact(Number(v))} width={52} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgb(148 163 184 / 0.12)' }} />
              {series.map((s, i) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.name}
                  stackId={stacked ? 'a' : undefined}
                  fill={seriesColor(i)}
                  fillOpacity={0.78}
                  style={{ filter: `url(#bar-shadow-${s.key})` }}
                  radius={stacked && i < series.length - 1 ? 0 : [4, 4, 0, 0]}
                  maxBarSize={hasLegend && !stacked ? 18 : 32}
                  stroke={stacked ? CHART.surface : undefined}
                  strokeWidth={stacked ? 1 : 0}
                >
                  {data.map((point, index) => (
                    <Cell key={`${String(point[xKey])}-${index}`} fill={typeof point.color === 'string' ? point.color : seriesColor(i)} />
                  ))}
                </Bar>
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
