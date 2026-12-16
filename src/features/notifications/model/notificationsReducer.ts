import type { AsyncData, LoadAction } from '@/shared/types/async';
import type { Notification } from '../types';

export interface NotificationsState {
  /** History stored on the server. */
  history: AsyncData<Notification[]>;
  /** Created in this browser session, newest first. Kept apart so reloading history cannot lose them. */
  local: Notification[];
  /** Ids of local notifications that are still on screen as toasts. */
  toasts: string[];
}

export type NotificationsAction =
  | LoadAction<Notification[]>
  | { type: 'added'; notification: Notification }
  | { type: 'toastClosed'; id: string }
  | { type: 'allRead' }
  | { type: 'readFailed'; unreadIds: string[] };

export const initialNotifications: NotificationsState = {
  history: { status: 'idle' },
  local: [],
  toasts: [],
};

const mapAll = (state: NotificationsState, change: (item: Notification) => Notification) => ({
  ...state,
  local: state.local.map(change),
  history:
    state.history.status === 'success'
      ? { ...state.history, data: state.history.data.map(change) }
      : state.history,
});

export function notificationsReducer(
  state: NotificationsState,
  action: NotificationsAction,
): NotificationsState {
  switch (action.type) {
    case 'loadStarted':
      return { ...state, history: { status: 'loading' } };
    case 'loadSucceeded':
      return { ...state, history: { status: 'success', data: action.data } };
    case 'loadFailed':
      return { ...state, history: { status: 'error', message: action.message } };
    case 'added':
      return {
        ...state,
        local: [action.notification, ...state.local],
        toasts: [...state.toasts, action.notification.id],
      };
    case 'toastClosed':
      return { ...state, toasts: state.toasts.filter((id) => id !== action.id) };
    case 'allRead':
      return mapAll(state, (item) => ({ ...item, read: true }));
    case 'readFailed':
      return mapAll(state, (item) =>
        action.unreadIds.includes(item.id) ? { ...item, read: false } : item,
      );
  }
}

export const selectAll = ({ local, history }: NotificationsState): Notification[] =>
  history.status === 'success' ? [...local, ...history.data] : local;
