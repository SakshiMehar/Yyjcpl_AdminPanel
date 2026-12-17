import { useId } from 'react';
import { cn } from '@/utils/cn';
import { daysAgoInput, toDateInput } from '@/utils/format';
import { controlClass } from './FormField';

interface DateRangeFilterProps {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  label?: string;
  showPresets?: boolean;
  className?: string;
}

const PRESETS = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1Y', days: 365 },
];

/** From / to date inputs with optional quick presets. */
export function DateRangeFilter({ from, to, onChange, label = 'Date range', showPresets, className }: DateRangeFilterProps) {
  const id = useId();
  const today = toDateInput(new Date());
  return (
    <div className={cn('min-w-0', className)}>
      <span id={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <div role="group" aria-labelledby={id} className="flex flex-wrap items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <input
            type="date"
            value={from}
            max={to || today}
            onChange={e => onChange(e.target.value, to)}
            aria-label="From date"
            className={controlClass(false, 'h-11 min-w-0 flex-1 px-3 md:h-10')}
          />
          <span className="text-sm text-slate-400">to</span>
          <input
            type="date"
            value={to}
            min={from || undefined}
            max={today}
            onChange={e => onChange(from, e.target.value)}
            aria-label="To date"
            className={controlClass(false, 'h-11 min-w-0 flex-1 px-3 md:h-10')}
          />
        </div>
        {showPresets && (
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {PRESETS.map(p => {
              const pf = daysAgoInput(p.days - 1);
              const active = from === pf && to === today;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onChange(pf, today)}
                  className={cn(
                    'rounded-md px-2.5 py-1.5 text-xs font-medium',
                    active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
