import type { HttpClient } from '@/shared/api/httpClient';
import type { Credentials, ProfileFields, User } from '../types';

export interface SessionApi {
  signIn(credentials: Credentials): Promise<{ token: string; user: User }>;
  restore(signal: AbortSignal): Promise<User>;
  signOut(): Promise<void>;
  updateProfile(fields: ProfileFields): Promise<User>;
}

export const createSessionApi = (http: HttpClient): SessionApi => ({
  signIn: (credentials) => http.post('/session', credentials),
  restore: (signal) => http.get('/session', signal),
  signOut: () => http.delete('/session'),
  updateProfile: (fields) => http.patch('/profile', fields),
});
