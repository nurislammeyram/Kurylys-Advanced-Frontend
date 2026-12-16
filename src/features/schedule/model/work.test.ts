import { describe, expect, it } from 'vitest';
import type { Work } from '../types';
import { createTimelineScale } from './timeline';
import { plannedProgress, workStatus } from './work';

const work = (patch: Partial<Work> = {}): Work => ({
  id: 'w',
  siteId: 's',
  crewId: 'c',
  name: 'Frame',
  start: '2026-03-02',
  end: '2026-03-11',
  progress: 0,
  ...patch,
});

describe('plannedProgress', () => {
  it.each([
    ['2026-03-01', 0],
    ['2026-03-02', 10],
    ['2026-03-06', 50],
    ['2026-03-11', 100],
    ['2026-04-01', 100],
  ])('on %s is %i%%', (day, expected) => {
    expect(plannedProgress(work(), day)).toBe(expected);
  });
});

describe('workStatus', () => {
  it.each([
    ['upcoming', 0, '2026-03-01'],
    ['onTrack', 40, '2026-03-06'],
    ['behind', 39, '2026-03-06'],
    ['behind', 99, '2026-03-12'],
    ['done', 100, '2026-03-06'],
  ])('is %s at %i%% on %s', (status, progress, day) => {
    expect(workStatus(work({ progress }), day)).toBe(status);
  });
});

describe('createTimelineScale', () => {
  it('covers whole weeks from Monday to Sunday', () => {
    const scale = createTimelineScale([work()], '2026-03-04');
    expect(scale.weeks.map((week) => week.day)).toEqual(['2026-03-02', '2026-03-09']);
    expect(scale.place('2026-03-02', '2026-03-15')).toEqual({ left: 0, width: 100 });
  });
});
