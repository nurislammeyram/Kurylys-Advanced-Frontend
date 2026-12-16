import { useReducer } from 'react';
import type { AsyncData, LoadAction } from '@/shared/types/async';
import { useLoad } from './useLoad';

function asyncReducer<T>(_: AsyncData<T>, action: LoadAction<T>): AsyncData<T> {
  switch (action.type) {
    case 'loadStarted':
      return { status: 'loading' };
    case 'loadSucceeded':
      return { status: 'success', data: action.data };
    case 'loadFailed':
      return { status: 'error', message: action.message };
  }
}

/** Remote data that only one screen needs, kept in local state instead of a global context. */
export function useAsyncData<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [state, dispatch] = useReducer(asyncReducer<T>, { status: 'idle' });
  const reload = useLoad(load, dispatch);
  return { state, reload };
}
