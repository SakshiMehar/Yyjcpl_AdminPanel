/**
 * ⚠️ SAMPLE DATA HELPERS – used only while VITE_USE_SAMPLE_DATA=true.
 */
import type { ListParams, Paginated } from '@/types';

/** Deterministic pseudo-random generator so the sample data is the same on every load. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
export const daysAgo = (d: number) => hoursAgo(d * 24);

export function paginate<T>(rows: T[], params: ListParams): Paginated<T> {
  const start = (params.page - 1) * params.pageSize;
  return {
    items: rows.slice(start, start + params.pageSize),
    page: params.page,
    pageSize: params.pageSize,
    total: rows.length,
  };
}

export function matchesSearch(search: string | undefined, ...fields: (string | undefined)[]) {
  if (!search) return true;
  const q = search.trim().toLowerCase();
  return fields.some(f => f?.toLowerCase().includes(q));
}

export function inDateRange(iso: string, from?: string, to?: string) {
  const t = new Date(iso).getTime();
  if (from && t < new Date(`${from}T00:00:00`).getTime()) return false;
  if (to && t > new Date(`${to}T23:59:59`).getTime()) return false;
  return true;
}

export function sortRows<T>(rows: T[], sortBy?: string, sortDir: 'asc' | 'desc' = 'desc'): T[] {
  if (!sortBy) return rows;
  const dir = sortDir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const av = (a as Record<string, unknown>)[sortBy];
    const bv = (b as Record<string, unknown>)[sortBy];
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
  });
}

export const notFound = (what: string) => {
  throw { status: 404, message: `${what} not found.` };
};
