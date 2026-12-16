import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationsProvider, Toasts } from '@/features/notifications';
import { ScheduleProvider, useScheduleActions, type Work } from '@/features/schedule';
import { defaultSettings, SettingsProvider, type Settings } from '@/features/settings';
import { createEventBus } from '@/shared/lib/eventBus';
import { createStoredValue } from '@/shared/lib/storage';
import { ScheduleNotifications } from './integrations';
import type { AppEvents } from './services';

const work: Work = {
  id: 'w1',
  siteId: 's1',
  crewId: 'c1',
  name: 'Piling',
  start: '2026-03-02',
  end: '2026-03-11',
  progress: 0,
};
const site = { id: 's1', name: 'School', city: 'Astana' };

function AddButton() {
  const { createWork } = useScheduleActions();
  return <button onClick={() => createWork(work, site)}>Add</button>;
}

/** Real providers wired together, with fake APIs injected through props. */
function renderApp(settings: Settings) {
  const events = createEventBus<AppEvents>();
  const createWork = vi.fn(async () => work);
  render(
    <SettingsProvider store={createStoredValue('test', settings)}>
      <NotificationsProvider api={{ getAll: async () => [], markAllRead: async () => {} }}>
        <ScheduleProvider
          events={events}
          api={{
            getSchedule: async () => ({ sites: [site], crews: [], works: [] }),
            createWork,
            updateWork: async () => work,
            deleteWork: async () => {},
          }}
        >
          <ScheduleNotifications events={events} />
          <AddButton />
          <Toasts />
        </ScheduleProvider>
      </NotificationsProvider>
    </SettingsProvider>,
  );
  return createWork;
}

describe('schedule -> notifications', () => {
  beforeEach(() => localStorage.clear());

  it('shows a toast when a work is created in another feature', async () => {
    renderApp(defaultSettings);
    await userEvent.click(screen.getByText('Add'));
    expect(await screen.findByText('Piling added')).toBeInTheDocument();
  });

  it('stays silent when the user has turned the notification off', async () => {
    const createWork = renderApp({ ...defaultSettings, notifyNewWork: false });
    await userEvent.click(screen.getByText('Add'));
    await waitFor(() => expect(createWork).toHaveResolved());
    expect(screen.queryByText('Piling added')).not.toBeInTheDocument();
  });
});
