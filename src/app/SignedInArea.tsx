import { AnalyticsApiProvider } from '@/features/analytics';
import { NotificationsProvider } from '@/features/notifications';
import { ScheduleProvider } from '@/features/schedule';
import { RequireSession } from '@/features/session';
import { ScheduleNotifications } from './integrations';
import { AppShell } from './layout/AppShell';
import type { Services } from './services';

/**
 * Providers that live as long as the user is signed in. Signing out unmounts
 * them, so no data of one user can leak into the session of another.
 */
export function SignedInArea({ services }: { services: Services }) {
  return (
    <RequireSession>
      <NotificationsProvider api={services.notificationsApi}>
        <ScheduleProvider api={services.scheduleApi} events={services.events}>
          <AnalyticsApiProvider api={services.analyticsApi}>
            <ScheduleNotifications events={services.events} />
            <AppShell />
          </AnalyticsApiProvider>
        </ScheduleProvider>
      </NotificationsProvider>
    </RequireSession>
  );
}
