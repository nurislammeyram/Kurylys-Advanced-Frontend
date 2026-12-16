import { useNotifications } from '../model/NotificationsProvider';
import { selectAll } from '../model/notificationsReducer';

/** Unread counter for the navigation. Renders nothing when everything is read. */
export function UnreadBadge() {
  const count = selectAll(useNotifications()).filter((item) => !item.read).length;
  if (count === 0) return null;
  return (
    <span className="badge">
      {count}
      <span className="sr-only"> unread</span>
    </span>
  );
}
