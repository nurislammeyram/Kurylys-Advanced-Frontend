import { useEffect } from 'react';
import { useNotificationsActions } from '@/features/notifications';
import { useSessionActions } from '@/features/session';
import { useSettings } from '@/features/settings';
import type { EventBus } from '@/shared/lib/eventBus';
import type { AppEvents } from './services';

/**
 * Reactions that involve more than one feature live here, in the app layer.
 * The features on both sides stay unaware of each other.
 */

/** schedule -> notifications, respecting the preferences from settings. */
export function ScheduleNotifications({ events }: { events: EventBus<AppEvents> }) {
  const { notify } = useNotificationsActions();
  const { notifyNewWork, notifyFinishedWork } = useSettings().settings;

  useEffect(() => {
    if (!notifyNewWork) return;
    return events.on('work:created', ({ work, site }) =>
      notify({
        tone: 'info',
        title: `${work.name} added`,
        body: `New work at ${site?.name ?? 'an unknown site'}.`,
      }),
    );
  }, [events, notify, notifyNewWork]);

  useEffect(() => {
    if (!notifyFinishedWork) return;
    return events.on('work:finished', ({ work, site }) =>
      notify({
        tone: 'success',
        title: `${work.name} finished`,
        body: `Progress reached 100% at ${site?.name ?? 'an unknown site'}.`,
      }),
    );
  }, [events, notify, notifyFinishedWork]);

  return null;
}

/** HTTP client -> session: a rejected token signs the user out. */
export function SessionExpiry({ events }: { events: EventBus<AppEvents> }) {
  const { expire } = useSessionActions();
  useEffect(() => events.on('session:expired', expire), [events, expire]);
  return null;
}
