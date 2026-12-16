export interface Notification {
  id: string;
  tone: 'info' | 'success' | 'warning';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export type NewNotification = Pick<Notification, 'tone' | 'title' | 'body'>;
