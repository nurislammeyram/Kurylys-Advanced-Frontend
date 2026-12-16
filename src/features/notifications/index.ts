/** Public API of the notifications feature. It knows nothing about who sends notifications. */
import { lazy } from 'react';

export const NotificationsPage = lazy(() => import('./containers/NotificationsPage'));

export { Toasts } from './containers/Toasts';
export { UnreadBadge } from './containers/UnreadBadge';
export { NotificationsProvider, useNotificationsActions } from './model/NotificationsProvider';
export { createNotificationsApi, type NotificationsApi } from './api/notificationsApi';
