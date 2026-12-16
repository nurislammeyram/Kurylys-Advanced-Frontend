import { describe, expect, it } from 'vitest';
import type { Work } from '../types';
import { findWork, initialSchedule, scheduleReducer, type ScheduleState } from './scheduleReducer';

const work: Work = {
  id: 'w1',
  siteId: 's1',
  crewId: 'c1',
  name: 'Piling',
  start: '2026-03-02',
  end: '2026-03-11',
  progress: 40,
};
const loaded: ScheduleState = {
  ...initialSchedule,
  data: { status: 'success', data: { sites: [], crews: [], works: [work] } },
};

describe('scheduleReducer', () => {
  it('shows an update at once and keeps the old value for a rollback', () => {
    const state = scheduleReducer(loaded, {
      type: 'updateStarted',
      id: 'w1',
      patch: { progress: 70 },
    });
    expect(findWork(state, 'w1')?.progress).toBe(70);
    expect(state.saving.w1.progress).toBe(40);
  });

  it('restores the old value when saving fails', () => {
    const started = scheduleReducer(loaded, {
      type: 'updateStarted',
      id: 'w1',
      patch: { progress: 70 },
    });
    const failed = scheduleReducer(started, { type: 'saveFailed', id: 'w1', message: '503' });
    expect(findWork(failed, 'w1')).toEqual(work);
    expect(failed.saving).toEqual({});
    expect(failed.saveError).toBe('503');
  });

  it('keeps the first rollback value while a request is in flight', () => {
    const first = scheduleReducer(loaded, {
      type: 'updateStarted',
      id: 'w1',
      patch: { progress: 70 },
    });
    const second = scheduleReducer(first, {
      type: 'updateStarted',
      id: 'w1',
      patch: { progress: 90 },
    });
    expect(second).toBe(first);
  });

  it('removes a work only after the server confirms', () => {
    const started = scheduleReducer(loaded, { type: 'deleteStarted', id: 'w1' });
    expect(findWork(started, 'w1')).toBeDefined();
    const done = scheduleReducer(started, { type: 'deleteSucceeded', id: 'w1' });
    expect(findWork(done, 'w1')).toBeUndefined();
  });

  it('does not mutate the previous state', () => {
    const snapshot = structuredClone(loaded);
    scheduleReducer(loaded, { type: 'updateStarted', id: 'w1', patch: { progress: 70 } });
    expect(loaded).toEqual(snapshot);
  });
});
