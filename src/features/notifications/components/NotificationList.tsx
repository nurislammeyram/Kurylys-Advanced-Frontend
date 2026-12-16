import { formatRelative } from '@/shared/lib/date';
import type { Notification } from '../types';

export function NotificationList({ items }: { items: Notification[] }) {
  if (items.length === 0)
    return (
      <p className="empty">Nothing yet. New and finished works on the schedule will appear here.</p>
    );
  return (
    <ul className="notification-list">
      {items.map((item) => (
        <li key={item.id} className={`notification tone-${item.tone}`} data-unread={!item.read}>
          <div>
            <h2>
              {item.title}
              {!item.read && <span className="sr-only"> (unread)</span>}
            </h2>
            <p>{item.body}</p>
          </div>
          <time dateTime={item.createdAt}>{formatRelative(item.createdAt)}</time>
        </li>
      ))}
    </ul>
  );
}
