/**
 * Remote data as a discriminated union. Impossible combinations
 * (for example "loading" together with "error") cannot be expressed.
 */
export type AsyncData<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

export type LoadAction<T> =
  | { type: 'loadStarted' }
  | { type: 'loadSucceeded'; data: T }
  | { type: 'loadFailed'; message: string };
