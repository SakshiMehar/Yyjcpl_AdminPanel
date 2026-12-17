import { useCallback, useRef, useState } from 'react';
import type { ApiError } from '@/types';
import { toApiError } from '@/utils/errors';

/**
 * Wraps a create / update / delete service call with loading and error state.
 *
 *   const approve = useApiMutation(jobsService.decide);
 *   await approve.mutate(id, 'APPROVED');   // throws ApiError on failure
 */
export function useApiMutation<A extends unknown[], R>(fn: (...args: A) => Promise<R>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | undefined>(undefined);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const mutate = useCallback(async (...args: A): Promise<R> => {
    setLoading(true);
    setError(undefined);
    try {
      return await fnRef.current(...args);
    } catch (err) {
      const apiError = toApiError(err);
      setError(apiError);
      throw apiError;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => setError(undefined), []);
  return { mutate, loading, error, reset };
}
