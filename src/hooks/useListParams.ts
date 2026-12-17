import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DEFAULT_PAGE_SIZE } from '@/config/app';

/**
 * Pagination, search and filter state for list screens, kept in the URL
 * (?page=2&q=react&status=ACTIVE) so it survives refresh, back/forward and sharing.
 *
 *   const list = useListParams({ status: '', location: '' });
 *   list.filters.status; list.setFilter('status', 'ACTIVE'); list.setPage(2);
 */
export function useListParams<F extends Record<string, string>>(defaults: F) {
  const [sp, setSp] = useSearchParams();
  const defaultsKey = JSON.stringify(defaults);

  const page = Math.max(1, Number(sp.get('page')) || 1);
  const pageSize = Number(sp.get('size')) || DEFAULT_PAGE_SIZE;
  const search = sp.get('q') ?? '';
  const dateFrom = sp.get('from') ?? '';
  const dateTo = sp.get('to') ?? '';

  const filters = useMemo(() => {
    const d = JSON.parse(defaultsKey) as F;
    return Object.fromEntries(Object.keys(d).map(k => [k, sp.get(k) ?? d[k]])) as F;
  }, [sp, defaultsKey]);

  const update = useCallback(
    (patch: Record<string, string | number | undefined>, resetPage = true) => {
      setSp(
        prev => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([k, v]) => {
            if (v === undefined || v === '' || v === null) next.delete(k);
            else next.set(k, String(v));
          });
          if (resetPage && !('page' in patch)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setSp],
  );

  const activeFilterCount =
    Object.entries(filters).filter(([k, v]) => v && v !== (JSON.parse(defaultsKey) as F)[k]).length +
    (dateFrom || dateTo ? 1 : 0);

  return {
    page,
    pageSize,
    search,
    dateFrom,
    dateTo,
    filters,
    activeFilterCount,
    setPage: (p: number) => update({ page: p > 1 ? p : undefined }, false),
    setPageSize: (s: number) => update({ size: s }),
    setSearch: (q: string) => update({ q }),
    setFilter: (key: keyof F & string, value: string) => update({ [key]: value }),
    setDateRange: (from: string, to: string) => update({ from, to }),
    /** Clears search, filters, dates and paging – other URL params (e.g. ?view=) are kept. */
    reset: () =>
      setSp(
        prev => {
          const next = new URLSearchParams(prev);
          ['page', 'size', 'q', 'from', 'to', ...Object.keys(JSON.parse(defaultsKey) as F)].forEach(k => next.delete(k));
          return next;
        },
        { replace: true },
      ),
    /** Common params for service list calls. */
    params: { page, pageSize, search: search || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined },
  };
}
