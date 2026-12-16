import { createContext, useMemo, useReducer, type ReactNode } from 'react';
import { useLoad, useRequiredContext } from '@/shared/hooks';
import { errorMessage } from '@/shared/lib/errors';
import type { EventEmitter } from '@/shared/lib/eventBus';
import type { ScheduleApi } from '../api/scheduleApi';
import type { NewWork, ScheduleEvents, Site, Work, WorkPatch } from '../types';
import { initialSchedule, scheduleReducer, type ScheduleState } from './scheduleReducer';

interface ScheduleActions {
  /** Rejects when the server refuses, so the form can stay open and show the reason. */
  createWork(work: NewWork, site: Site | undefined): Promise<void>;
  /** Shows the change at once and rolls it back if the server refuses. */
  updateWork(work: Work, patch: WorkPatch, site: Site | undefined): Promise<void>;
  /** Resolves to true when the work is gone. */
  deleteWork(id: string): Promise<boolean>;
  dismissSaveError(): void;
  reload(): void;
}

// Two contexts: components that only call actions do not re-render when data changes.
const StateContext = createContext<ScheduleState | null>(null);
const ActionsContext = createContext<ScheduleActions | null>(null);

interface ScheduleProviderProps {
  api: ScheduleApi;
  events: EventEmitter<ScheduleEvents>;
  children: ReactNode;
}

export function ScheduleProvider({ api, events, children }: ScheduleProviderProps) {
  const [state, dispatch] = useReducer(scheduleReducer, initialSchedule);
  const reload = useLoad(api.getSchedule, dispatch);

  const actions = useMemo<ScheduleActions>(
    () => ({
      async createWork(newWork, site) {
        const work = await api.createWork(newWork);
        dispatch({ type: 'workCreated', work });
        events.emit('work:created', { work, site });
      },
      async updateWork(work, patch, site) {
        dispatch({ type: 'updateStarted', id: work.id, patch });
        try {
          const saved = await api.updateWork(work.id, patch);
          dispatch({ type: 'updateSucceeded', work: saved });
          if (saved.progress === 100 && work.progress < 100)
            events.emit('work:finished', { work: saved, site });
        } catch (error) {
          dispatch({ type: 'saveFailed', id: work.id, message: errorMessage(error) });
        }
      },
      async deleteWork(id) {
        dispatch({ type: 'deleteStarted', id });
        try {
          await api.deleteWork(id);
          dispatch({ type: 'deleteSucceeded', id });
          return true;
        } catch (error) {
          dispatch({ type: 'saveFailed', id, message: errorMessage(error) });
          return false;
        }
      },
      dismissSaveError: () => dispatch({ type: 'saveErrorDismissed' }),
      reload,
    }),
    [api, events, reload],
  );

  return (
    <ActionsContext value={actions}>
      <StateContext value={state}>{children}</StateContext>
    </ActionsContext>
  );
}

export const useSchedule = () => useRequiredContext(StateContext, 'ScheduleProvider');
export const useScheduleActions = () => useRequiredContext(ActionsContext, 'ScheduleProvider');
