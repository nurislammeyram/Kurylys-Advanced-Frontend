import { createContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { useRequiredContext } from '@/shared/hooks';
import { errorMessage } from '@/shared/lib/errors';
import type { StoredValue } from '@/shared/lib/storage';
import type { SessionApi } from '../api/sessionApi';
import type { Credentials, ProfileFields } from '../types';
import { sessionReducer, type SessionState } from './sessionReducer';

interface SessionActions {
  signIn(credentials: Credentials): Promise<void>;
  signOut(): void;
  /** Ends the session locally because the server no longer accepts it. */
  expire(): void;
  updateProfile(fields: ProfileFields): Promise<void>;
}

const StateContext = createContext<SessionState | null>(null);
const ActionsContext = createContext<SessionActions | null>(null);

interface SessionProviderProps {
  api: SessionApi;
  tokenStore: StoredValue<string | null>;
  children: ReactNode;
}

export function SessionProvider({ api, tokenStore, children }: SessionProviderProps) {
  const [state, dispatch] = useReducer(sessionReducer, { status: 'checking' });

  useEffect(() => {
    if (!tokenStore.read()) {
      dispatch({ type: 'signedOut' });
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    api.restore(signal).then(
      (user) => {
        if (!signal.aborted) dispatch({ type: 'signedIn', user });
      },
      (error) => {
        if (!signal.aborted) dispatch({ type: 'signedOut', notice: errorMessage(error) });
      },
    );
    return () => controller.abort();
  }, [api, tokenStore]);

  const actions = useMemo<SessionActions>(
    () => ({
      async signIn(credentials) {
        const { token, user } = await api.signIn(credentials);
        tokenStore.write(token);
        dispatch({ type: 'signedIn', user });
      },
      signOut() {
        // The user leaves at once; the server is told in the background.
        api.signOut().catch(() => undefined);
        tokenStore.clear();
        dispatch({ type: 'signedOut' });
      },
      expire() {
        tokenStore.clear();
        dispatch({ type: 'signedOut', notice: 'Your session has ended. Sign in again.' });
      },
      async updateProfile(fields) {
        dispatch({ type: 'profileUpdated', user: await api.updateProfile(fields) });
      },
    }),
    [api, tokenStore],
  );

  return (
    <ActionsContext value={actions}>
      <StateContext value={state}>{children}</StateContext>
    </ActionsContext>
  );
}

export const useSession = () => useRequiredContext(StateContext, 'SessionProvider');
export const useSessionActions = () => useRequiredContext(ActionsContext, 'SessionProvider');
