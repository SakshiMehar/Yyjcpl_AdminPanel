import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZE_OPTIONS } from '@/config/app';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

function pageList(page: number, pages: number): (number | '…')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const list: (number | '…')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  if (start > 2) list.push('…');
  for (let p = start; p <= end; p++) list.push(p);
  if (end < pages - 1) list.push('…');
  list.push(pages);
  return list;
}

export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = 'inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors md:h-9 md:min-w-9';

  return (
    <nav aria-label="Pagination" className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex items-center justify-between gap-4 text-sm text-slate-500 sm:justify-start">
        <span>
          Showing <span className="font-medium text-slate-700">{formatNumber(from)}</span>–
          <span className="font-medium text-slate-700">{formatNumber(to)}</span> of{' '}
          <span className="font-medium text-slate-700">{formatNumber(total)}</span>
        </span>
        {onPageSizeChange && (
          <label className="flex items-center gap-2">
            <span className="hidden lg:inline">Rows</span>
            <select
              value={pageSize}
              onChange={e => onPageSizeChange(Number(e.target.value))}
              className="h-9 cursor-pointer rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-700"
              aria-label="Rows per page"
            >
              {PAGE_SIZE_OPTIONS.map(s => (
                <option key={s} value={s}>
                  {s} / page
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center justify-between gap-1 sm:justify-end">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={cn(btn, 'gap-1 border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40')}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sm:hidden">Prev</span>
        </button>
        <span className="px-2 text-sm text-slate-600 sm:hidden">
          Page {page} of {pages}
        </span>
        <div className="hidden items-center gap-1 sm:flex">
          {pageList(page, pages).map((p, i) =>
            p === '…' ? (
              <span key={`gap-${i}`} className="px-1 text-slate-400">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? 'page' : undefined}
                className={cn(btn, p === page ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100')}
              >
                {p}
              </button>
            ),
          )}
        </div>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className={cn(btn, 'gap-1 border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40')}
          aria-label="Next page"
        >
          <span className="sm:hidden">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
