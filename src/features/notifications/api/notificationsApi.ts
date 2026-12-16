import type { HttpClient } from '@/shared/api/httpClient';
import type { Notification } from '../types';

export interface NotificationsApi {
  getAll(signal: AbortSignal): Promise<Notification[]>;
  markAllRead(): Promise<void>;
}

export const createNotificationsApi = (http: HttpClient): NotificationsApi => ({
  getAll: (signal) => http.get('/notifications', signal),
  markAllRead: () => http.post('/notifications/read'),
});
