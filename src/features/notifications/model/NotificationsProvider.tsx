import { createContext, useMemo, useReducer, type ReactNode } from 'react';
import { useLoad, useRequiredContext } from '@/shared/hooks';
import type { NotificationsApi } from '../api/notificationsApi';
import type { NewNotification, Notification } from '../types';
import {
  initialNotifications,
  notificationsReducer,
  type NotificationsState,
} from './notificationsReducer';

interface NotificationsActions {
  /** Adds a notification to the list and shows it as a toast. */
  notify(notification: NewNotification): void;
  closeToast(id: string): void;
  /** Marks everything as read at once and takes it back if the server refuses. */
  markAllRead(unread: Notification[]): Promise<void>;
  reload(): void;
}

const StateContext = createContext<NotificationsState | null>(null);
const ActionsContext = createContext<NotificationsActions | null>(null);

interface NotificationsProviderProps {
  api: NotificationsApi;
  children: ReactNode;
}

export function NotificationsProvider({ api, children }: NotificationsProviderProps) {
  const [state, dispatch] = useReducer(notificationsReducer, initialNotifications);
  const reload = useLoad(api.getAll, dispatch);

  const actions = useMemo<NotificationsActions>(
    () => ({
      notify(notification) {
        dispatch({
          type: 'added',
          notification: {
            ...notification,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            read: false,
          },
        });
      },
      closeToast: (id) => dispatch({ type: 'toastClosed', id }),
      async markAllRead(unread) {
        dispatch({ type: 'allRead' });
        try {
          await api.markAllRead();
        } catch (error) {
          dispatch({ type: 'readFailed', unreadIds: unread.map((item) => item.id) });
          throw error;
        }
      },
      reload,
    }),
    [api, reload],
  );

  return (
    <ActionsContext value={actions}>
      <StateContext value={state}>{children}</StateContext>
    </ActionsContext>
  );
}

export const useNotifications = () => useRequiredContext(StateContext, 'NotificationsProvider');
export const useNotificationsActions = () =>
  useRequiredContext(ActionsContext, 'NotificationsProvider');
