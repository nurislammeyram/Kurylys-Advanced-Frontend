/** Public API of the session feature: sign-in, route guard and user profile. */
import { lazy } from 'react';

export const SignInPage = lazy(() => import('./containers/SignInPage'));
export const ProfilePage = lazy(() => import('./containers/ProfilePage'));

export { RequireSession } from './containers/RequireSession';
export { SessionProvider, useSession, useSessionActions } from './model/SessionProvider';
export { createSessionApi, type SessionApi } from './api/sessionApi';
export type { User } from './types';
