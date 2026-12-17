import type { AxiosRequestConfig } from 'axios';
import { ENV } from '@/config/env';
import type { Paginated } from '@/types';
import { toApiError } from '@/utils/errors';
import { apiClient } from './apiClient';

/** Simulated latency so loading states are visible in sample-data mode. */
const SAMPLE_DELAY_MS = 450;
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Runs one API call.
 *  - Sample mode (VITE_USE_SAMPLE_DATA=true): returns `sample()` after a short delay.
 *  - Live mode: sends `config` through the shared Axios client, unwraps a `{ data }`
 *    envelope if present and passes the body to `map` (adapt backend → UI types there).
 * Errors are always thrown as a normalised ApiError.
 */
export async function apiRequest<T, Raw = unknown>(
  config: AxiosRequestConfig,
  sample: () => T | Promise<T>,
  map?: (raw: Raw) => T,
): Promise<T> {
  try {
    if (ENV.USE_SAMPLE_DATA) {
      await wait(SAMPLE_DELAY_MS);
      return await sample();
    }
    const response = await apiClient.request(config);
    const body = unwrap(response.data) as Raw;
    return map ? map(body) : (body as unknown as T);
  } catch (error) {
    throw toApiError(error);
  }
}

/** `{ data: X }` → X ; `X` → X */
export function unwrap(body: unknown): unknown {
  if (body && typeof body === 'object' && 'data' in body && Object.keys(body).length <= 4) {
    const { data } = body as { data: unknown };
    // keep paginated envelopes like { data: [...], meta } intact for toPaginated
    if (!Array.isArray(data)) return data;
  }
  return body;
}

type RawPage<T> = {
  items?: T[];
  content?: T[];
  data?: T[];
  results?: T[];
  total?: number;
  totalElements?: number;
  totalItems?: number;
  count?: number;
  page?: number;
  number?: number;
  pageSize?: number;
  size?: number;
  limit?: number;
  meta?: { total?: number; page?: number; pageSize?: number; limit?: number };
};

/**
 * Adapts common pagination shapes to Paginated<T>:
 * { items, total }, Spring { content, totalElements, number, size },
 * { data: [], meta: { total } }, { results, count } or a plain array.
 */
export function toPaginated<T>(raw: unknown, params: { page: number; pageSize: number }): Paginated<T> {
  if (Array.isArray(raw)) {
    return { items: raw as T[], total: raw.length, page: params.page, pageSize: params.pageSize };
  }
  const r = (raw ?? {}) as RawPage<T>;
  const items = r.items ?? r.content ?? r.data ?? r.results ?? [];
  const isZeroBased = r.number !== undefined && r.page === undefined;
  return {
    items,
    total: r.total ?? r.totalElements ?? r.totalItems ?? r.count ?? r.meta?.total ?? items.length,
    page: isZeroBased ? (r.number ?? 0) + 1 : (r.page ?? r.meta?.page ?? params.page),
    pageSize: r.pageSize ?? r.size ?? r.limit ?? r.meta?.pageSize ?? r.meta?.limit ?? params.pageSize,
  };
}

/** Drops empty filter values so they are not sent as query params. */
export function cleanParams<P extends object>(params: P): Partial<P> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as Partial<P>;
}
