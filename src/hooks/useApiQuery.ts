import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApiError } from '@/types';
import { toApiError } from '@/utils/errors';

export interface QueryState<T> {
  data: T | undefined;
  /** True on every load, including refetches (previous data stays visible). */
  loading: boolean;
  error: ApiError | undefined;
  refetch: () => void;
  setData: React.Dispatch<React.SetStateAction<T | undefined>>;
}

/**
 * Loads data from a service function and tracks loading / error state.
 * Re-runs whenever `deps` change; stale responses are ignored.
 *
 *   const { data, loading, error, refetch } = useApiQuery(() => jobsService.list(params), [params]);
 */
export function useApiQuery<T>(fetcher: () => Promise<T>, deps: unknown[], options: { enabled?: boolean } = {}): QueryState<T> {
  const { enabled = true } = options;
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<ApiError | undefined>(undefined);
  const [tick, setTick] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(undefined);
    fetcherRef
      .current()
      .then(result => {
        if (!cancelled) setData(result);
      })
      .catch(err => {
        if (!cancelled) setError(toApiError(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, enabled]);

  const refetch = useCallback(() => setTick(t => t + 1), []);
  return { data, loading, error, refetch, setData };
}
