import { Toast } from '../components/Toast';
import { useNotifications, useNotificationsActions } from '../model/NotificationsProvider';

export function Toasts() {
  const { local, toasts } = useNotifications();
  const { closeToast } = useNotificationsActions();
  return (
    <ul className="toasts" aria-live="polite">
      {local
        .filter((item) => toasts.includes(item.id))
        .map((item) => (
          <Toast key={item.id} notification={item} onClose={closeToast} />
        ))}
    </ul>
  );
}
