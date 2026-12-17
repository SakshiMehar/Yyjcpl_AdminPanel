import type { TooltipProps } from 'recharts';
import { formatNumber } from '@/utils/format';

/** Shared hover tooltip: period label, then one row per series (swatch + name + value). */
export function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-40 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs shadow-pop">
      {label !== undefined && <p className="mb-1.5 font-semibold text-slate-900">{label}</p>}
      <ul className="space-y-1">
        {payload.map(item => (
          <li key={String(item.dataKey ?? item.name)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: item.color ?? (item.payload as { fill?: string })?.fill }} />
              {item.name}
            </span>
            <span className="font-semibold tabular-nums text-slate-900">{formatNumber(Number(item.value ?? 0))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Legend rendered as HTML so it wraps nicely on narrow screens. */
export function ChartLegend({ items }: { items: { name: string; color: string }[] }) {
  if (items.length < 2) return null;
  return (
    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
      {items.map(i => (
        <li key={i.name} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: i.color }} aria-hidden />
          {i.name}
        </li>
      ))}
    </ul>
  );
}
