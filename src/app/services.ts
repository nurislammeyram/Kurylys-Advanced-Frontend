import { createAnalyticsApi } from '@/features/analytics';
import { createNotificationsApi } from '@/features/notifications';
import { createScheduleApi, type ScheduleEvents } from '@/features/schedule';
import { createSessionApi } from '@/features/session';
import { defaultSettings, type Settings } from '@/features/settings';
import { createHttpClient } from '@/shared/api/httpClient';
import { createEventBus } from '@/shared/lib/eventBus';
import { createStoredValue } from '@/shared/lib/storage';

/** Every event that can cross a feature boundary. Features see only their own part. */
export interface AppEvents extends ScheduleEvents {
  'session:expired': null;
}

/**
 * Composition root: the only place where concrete services are created and
 * connected. Everything below receives them through provider props.
 */
export function createServices(fetchFn?: typeof fetch) {
  const events = createEventBus<AppEvents>();
  const tokenStore = createStoredValue<string | null>('kurylys.token', null);
  const settingsStore = createStoredValue<Settings>('kurylys.settings', defaultSettings);

  const http = createHttpClient({
    baseUrl: '/api',
    fetchFn,
    getToken: tokenStore.read,
    getExtraHeaders: () => ({ 'x-mock-failure': settingsStore.read().mockFailure }),
    onUnauthorized: () => events.emit('session:expired', null),
  });

  return {
    events,
    tokenStore,
    settingsStore,
    sessionApi: createSessionApi(http),
    scheduleApi: createScheduleApi(http),
    analyticsApi: createAnalyticsApi(http),
    notificationsApi: createNotificationsApi(http),
  };
}

export type Services = ReturnType<typeof createServices>;
