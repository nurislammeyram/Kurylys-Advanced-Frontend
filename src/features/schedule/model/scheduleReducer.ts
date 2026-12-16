import type { AsyncData, LoadAction } from '@/shared/types/async';
import type { ScheduleData, Work, WorkPatch } from '../types';

export interface ScheduleState {
  data: AsyncData<ScheduleData>;
  /**
   * Works with a request in flight, as they were before the change.
   * The entry is used to roll back when the server refuses.
   */
  saving: Record<string, Work>;
  saveError: string | null;
}

export type ScheduleAction =
  | LoadAction<ScheduleData>
  | { type: 'workCreated'; work: Work }
  | { type: 'updateStarted'; id: string; patch: WorkPatch }
  | { type: 'deleteStarted'; id: string }
  | { type: 'updateSucceeded'; work: Work }
  | { type: 'deleteSucceeded'; id: string }
  | { type: 'saveFailed'; id: string; message: string }
  | { type: 'saveErrorDismissed' };

export const initialSchedule: ScheduleState = {
  data: { status: 'idle' },
  saving: {},
  saveError: null,
};

function without(saving: ScheduleState['saving'], id: string) {
  const { [id]: _finished, ...rest } = saving;
  void _finished;
  return rest;
}

function withWorks(state: ScheduleState, change: (works: Work[]) => Work[]): ScheduleState {
  if (state.data.status !== 'success') return state;
  const { data } = state.data;
  return { ...state, data: { status: 'success', data: { ...data, works: change(data.works) } } };
}

const replace = (next: Work) => (works: Work[]) =>
  works.map((work) => (work.id === next.id ? next : work));

export const findWork = (state: ScheduleState, id: string) =>
  state.data.status === 'success'
    ? state.data.data.works.find((work) => work.id === id)
    : undefined;

export function scheduleReducer(state: ScheduleState, action: ScheduleAction): ScheduleState {
  switch (action.type) {
    case 'loadStarted':
      return { ...initialSchedule, data: { status: 'loading' } };
    case 'loadSucceeded':
      return { ...state, data: { status: 'success', data: action.data } };
    case 'loadFailed':
      return { ...state, data: { status: 'error', message: action.message } };

    case 'workCreated':
      return withWorks(state, (works) => [...works, action.work]);

    case 'updateStarted':
    case 'deleteStarted': {
      const work = findWork(state, action.id);
      // One request per work at a time, otherwise it is unclear what to roll back to.
      if (!work || state.saving[action.id]) return state;
      const next = { ...state, saving: { ...state.saving, [work.id]: work }, saveError: null };
      return action.type === 'updateStarted'
        ? withWorks(next, replace({ ...work, ...action.patch }))
        : next;
    }
    case 'updateSucceeded':
      return withWorks(
        { ...state, saving: without(state.saving, action.work.id) },
        replace(action.work),
      );
    case 'deleteSucceeded':
      return withWorks({ ...state, saving: without(state.saving, action.id) }, (works) =>
        works.filter((work) => work.id !== action.id),
      );
    case 'saveFailed': {
      const before = state.saving[action.id];
      const next = {
        ...state,
        saving: without(state.saving, action.id),
        saveError: action.message,
      };
      return before ? withWorks(next, replace(before)) : next;
    }
    case 'saveErrorDismissed':
      return { ...state, saveError: null };
  }
}
