import type { ReactNode } from 'react';
import type { AsyncData } from '@/shared/types/async';
import { Button } from './Button';

interface AsyncViewProps<T> {
  state: AsyncData<T>;
  /** What is being loaded, in the user's words: "the schedule". */
  subject: string;
  onRetry: () => void;
  children: (data: T) => ReactNode;
}

/** Renders the right interface for each state of a request. `children` only ever sees real data. */
export function AsyncView<T>({ state, subject, onRetry, children }: AsyncViewProps<T>) {
  switch (state.status) {
    case 'idle':
    case 'loading':
      return (
        <div className="async-state" role="status">
          <span className="loader" aria-hidden="true" />
          Loading {subject}
        </div>
      );
    case 'error':
      return (
        <div className="async-state async-error" role="alert">
          <h2>Could not load {subject}</h2>
          <p>{state.message}</p>
          <Button variant="primary" onClick={onRetry}>
            Load again
          </Button>
        </div>
      );
    case 'success':
      return children(state.data);
  }
}
