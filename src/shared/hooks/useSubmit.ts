import { useState } from 'react';
import { errorMessage } from '@/shared/lib/errors';

/**
 * Pending and error state for one form submission.
 * `submit` resolves to true when the action succeeded.
 */
export function useSubmit<Args extends unknown[]>(action: (...args: Args) => Promise<unknown>) {
  const [state, setState] = useState<{ pending: boolean; error: string | null }>({
    pending: false,
    error: null,
  });

  async function submit(...args: Args): Promise<boolean> {
    setState({ pending: true, error: null });
    try {
      await action(...args);
      setState({ pending: false, error: null });
      return true;
    } catch (error) {
      setState({ pending: false, error: errorMessage(error) });
      return false;
    }
  }

  return { ...state, submit };
}
