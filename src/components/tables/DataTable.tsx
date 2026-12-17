import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { EmptyState, ErrorState, Skeleton } from '@/components/common/States';
import type { ApiError } from '@/types';
import { cn } from '@/utils/cn';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  /** Shown as the card heading on phones (use for the name/title column). */
  primary?: boolean;
  /** Omit from the phone card layout. */
  hideOnMobile?: boolean;
  /** Hide below the `lg` breakpoint in table layout (tablet). */
  hideOnTablet?: boolean;
  align?: 'left' | 'right' | 'center';
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: ApiError;
  onRetry?: () => void;
  onRowClick?: (row: T) => void;
  /** Row actions – last column on tablet/desktop, footer of each card on phones. */
  actions?: (row: T) => React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: LucideIcon;
  emptyAction?: React.ReactNode;
  skeletonRows?: number;
  /** Pagination or other footer content. */
  footer?: React.ReactNode;
  className?: string;
}

/**
 * Responsive data table.
 *  - md and up: a real <table> (scrolls horizontally inside the card if it must, never the page)
 *  - below md:  a stacked card per row, primary column as heading, label/value pairs below
 * Handles loading (skeleton / refetch overlay), error and empty states.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  error,
  onRetry,
  onRowClick,
  actions,
  emptyTitle = 'No records found',
  emptyDescription = 'Try changing the search or filters.',
  emptyIcon,
  emptyAction,
  skeletonRows = 6,
  footer,
  className,
}: DataTableProps<T>) {
  const firstLoad = loading && !rows;
  const refetching = loading && Boolean(rows);
  const primary = columns.find(c => c.primary) ?? columns[0];
  const secondary = columns.filter(c => c !== primary && !c.hideOnMobile);
  const align = (a?: Column<T>['align']) => (a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : 'text-left');

  let body: React.ReactNode;
  if (error && !rows) {
    body = <ErrorState message={error.message} onRetry={onRetry} />;
  } else if (firstLoad) {
    body = (
      <div className="divide-y divide-slate-100" aria-busy="true" aria-label="Loading">
        {Array.from({ length: skeletonRows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4 sm:px-5">
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
          </div>
        ))}
      </div>
    );
  } else if (!rows?.length) {
    body = <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  } else {
    body = (
      <>
        {/* Tablet / desktop: table */}
        <div className="scrollbar-thin hidden overflow-x-auto md:block">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                {columns.map(col => (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn(
                      'whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 first:pl-5 last:pr-5',
                      align(col.align),
                      col.hideOnTablet && 'hidden lg:table-cell',
                    )}
                  >
                    {col.header}
                  </th>
                ))}
                {actions && (
                  <th scope="col" className="sticky right-0 bg-slate-50 px-4 py-3 pr-5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(row => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn('group transition-all duration-150', onRowClick && 'cursor-pointer hover:bg-orange-50/50 dark:hover:bg-white/[0.035]')}
                >
                  {columns.map(col => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-3.5 align-middle text-slate-700 first:pl-5 last:pr-5',
                        align(col.align),
                        col.hideOnTablet && 'hidden lg:table-cell',
                        col.className,
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                  {actions && (
                    <td
                      className="sticky right-0 whitespace-nowrap bg-white px-4 py-3 pr-5 text-right shadow-[-8px_0_8px_-8px_rgb(15_23_42/0.12)] transition-colors duration-150 group-hover:bg-orange-50/50 lg:shadow-none"
                      onClick={e => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-1">{actions(row)}</div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Phone: cards */}
        <ul className="divide-y divide-slate-100 md:hidden">
          {rows.map(row => (
            <li key={rowKey(row)} className="px-4 py-4">
              <div
                role={onRowClick ? 'button' : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={onRowClick ? e => e.key === 'Enter' && onRowClick(row) : undefined}
                className={cn(onRowClick && 'cursor-pointer')}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">{primary.render(row)}</div>
                  {onRowClick && <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-slate-300" />}
                </div>
                {secondary.length > 0 && (
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                    {secondary.map(col => (
                      <div key={col.key} className="min-w-0">
                        <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{col.header}</dt>
                        <dd className="mt-0.5 min-w-0 break-words text-sm text-slate-700">{col.render(row)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              {actions && <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-slate-200 pt-3">{actions(row)}</div>}
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <div className={cn('card relative overflow-hidden', className)}>
      {refetching && (
        <div className="absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden bg-brand-100" aria-hidden>
          <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-brand-500" />
        </div>
      )}
      <div className={cn(refetching && 'pointer-events-none opacity-60 transition-opacity')} aria-busy={loading || undefined}>
        {body}
      </div>
      {error && rows && (
        <div className="border-t border-red-100 bg-red-50 px-5 py-2.5 text-sm text-red-700" role="alert">
          {error.message}{' '}
          {onRetry && (
            <button type="button" className="font-semibold underline" onClick={onRetry}>
              Retry
            </button>
          )}
        </div>
      )}
      {footer && rows && rows.length > 0 && <div className="border-t border-slate-100">{footer}</div>}
    </div>
  );
}
