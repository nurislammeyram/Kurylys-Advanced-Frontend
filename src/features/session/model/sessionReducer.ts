import type { User } from '../types';

export type SessionState =
  | { status: 'checking' }
  | { status: 'guest'; notice?: string }
  | { status: 'signedIn'; user: User };

export type SessionAction =
  | { type: 'signedIn'; user: User }
  | { type: 'signedOut'; notice?: string }
  | { type: 'profileUpdated'; user: User };

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'signedIn':
      return { status: 'signedIn', user: action.user };
    case 'signedOut':
      return { status: 'guest', notice: action.notice };
    case 'profileUpdated':
      // The answer may arrive after the user has signed out.
      return state.status === 'signedIn' ? { ...state, user: action.user } : state;
  }
}
