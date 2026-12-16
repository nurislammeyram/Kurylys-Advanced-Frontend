import { usePageTitle, useSubmit } from '@/shared/hooks';
import { AsyncView, Button, InlineError } from '@/shared/ui';
import { NotificationList } from '../components/NotificationList';
import { useNotifications, useNotificationsActions } from '../model/NotificationsProvider';
import { selectAll } from '../model/notificationsReducer';

export default function NotificationsPage() {
  usePageTitle('Notifications');
  const state = useNotifications();
  const { markAllRead, reload } = useNotificationsActions();
  const { submit, pending, error } = useSubmit(markAllRead);
  const items = selectAll(state);
  const unread = items.filter((item) => !item.read);

  return (
    <div className="page page-medium">
      <header className="page-header">
        <h1>Notifications</h1>
        <Button disabled={unread.length === 0 || pending} onClick={() => submit(unread)}>
          Mark all as read
        </Button>
      </header>
      {error && <InlineError message={`Still unread. ${error}`} />}
      <AsyncView state={state.history} subject="notifications" onRetry={reload}>
        {() => <NotificationList items={items} />}
      </AsyncView>
    </div>
  );
}
