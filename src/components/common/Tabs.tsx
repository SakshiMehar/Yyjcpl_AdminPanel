import { cn } from '@/utils/cn';

export interface TabItem<K extends string = string> {
  key: K;
  label: string;
  count?: number;
}

interface TabsProps<K extends string> {
  items: TabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  className?: string;
  ariaLabel?: string;
}

/** Underline tabs. Scrolls horizontally inside itself on small screens (never the page). */
export function Tabs<K extends string>({ items, value, onChange, className, ariaLabel }: TabsProps<K>) {
  return (
    <div className={cn('-mx-4 border-b border-slate-200 px-4 sm:mx-0 sm:px-0', className)}>
      <div role="tablist" aria-label={ariaLabel} className="no-scrollbar -mb-px flex gap-6 overflow-x-auto">
        {items.map(item => {
          const active = item.key === value;
          return (
            <button
              key={item.key}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChange(item.key)}
              className={cn(
                'flex shrink-0 items-center gap-2 border-b-2 py-3 text-sm font-medium transition-colors',
                active ? 'border-brand-500 text-brand-600' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700',
              )}
            >
              {item.label}
              {item.count !== undefined && (
                <span className={cn('rounded-full px-2 py-0.5 text-xs', active ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-600')}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Pill-style segmented control for compact choices (e.g. chart ranges). */
export function Segmented<K extends string>({ items, value, onChange, className }: TabsProps<K>) {
  return (
    <div className={cn('inline-flex rounded-lg bg-slate-100 p-1', className)} role="tablist">
      {items.map(item => (
        <button
          key={item.key}
          role="tab"
          type="button"
          aria-selected={item.key === value}
          onClick={() => onChange(item.key)}
          className={cn(
            'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
            item.key === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
