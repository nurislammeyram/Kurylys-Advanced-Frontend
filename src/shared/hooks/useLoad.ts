import { useCallback, useEffect, useState, type Dispatch } from 'react';
import { errorMessage } from '@/shared/lib/errors';
import type { LoadAction } from '@/shared/types/async';

/**
 * Runs a request on mount and reports its life cycle to a reducer.
 * A new run or an unmount aborts the previous request, so a late response
 * can never overwrite newer state. Returns a function that loads again.
 *
 * `load` must be a stable reference (module function or useCallback).
 */
export function useLoad<T>(
  load: (signal: AbortSignal) => Promise<T>,
  dispatch: Dispatch<LoadAction<T>>,
): () => void {
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    dispatch({ type: 'loadStarted' });
    load(signal).then(
      (data) => {
        if (!signal.aborted) dispatch({ type: 'loadSucceeded', data });
      },
      (error) => {
        if (!signal.aborted) dispatch({ type: 'loadFailed', message: errorMessage(error) });
      },
    );
    return () => controller.abort();
  }, [load, dispatch, attempt]);

  return useCallback(() => setAttempt((n) => n + 1), []);
}
