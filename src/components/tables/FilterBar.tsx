import { useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { SearchInput } from '@/components/forms/SearchInput';
import { cn } from '@/utils/cn';

interface FilterBarProps {
  search?: string;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
  /** Filter controls (Select, DateRangeFilter…). */
  children?: React.ReactNode;
  activeCount?: number;
  onReset?: () => void;
  /** Right-aligned actions such as Export. */
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Search + filters row above a table.
 * Phones: search and a "Filters" button that expands the controls in a stacked panel.
 * Tablet / desktop: controls laid out in a responsive grid, always visible.
 */
export function FilterBar({ search, onSearch, searchPlaceholder, children, activeCount = 0, onReset, actions, className }: FilterBarProps) {
  const [open, setOpen] = useState(false);
  const hasFilters = Boolean(children);

  return (
    <div className={cn('card p-3 sm:p-4', className)}>
      <div className="flex items-center gap-2">
        {onSearch && <SearchInput value={search ?? ''} onChange={onSearch} placeholder={searchPlaceholder} className="flex-1 md:max-w-sm" />}
        {hasFilters && (
          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 md:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeCount > 0 && <span className="rounded-full bg-brand-500 px-1.5 text-xs text-white">{activeCount}</span>}
          </button>
        )}
        {actions && <div className="ml-auto hidden shrink-0 items-center gap-2 md:flex">{actions}</div>}
      </div>

      {hasFilters && (
        <div className={cn('mt-3 md:mt-4 md:block', open ? 'block' : 'hidden')}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
          {onReset && activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      )}
      {actions && <div className="mt-3 flex flex-wrap gap-2 md:hidden">{actions}</div>}
    </div>
  );
}
