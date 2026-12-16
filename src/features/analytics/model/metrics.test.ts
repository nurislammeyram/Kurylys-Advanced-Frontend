import { describe, expect, it } from 'vitest';
import type { ScheduleData } from '@/features/schedule';
import { crewLoads, overallProgress, progressCurve } from './metrics';

const data: ScheduleData = {
  sites: [{ id: 's1', name: 'School', city: 'Astana' }],
  crews: [
    { id: 'small', name: 'Small', size: 1 },
    { id: 'big', name: 'Big', size: 3 },
  ],
  works: [
    {
      id: 'a',
      siteId: 's1',
      crewId: 'small',
      name: 'A',
      start: '2026-03-02',
      end: '2026-03-11',
      progress: 100,
    },
    {
      id: 'b',
      siteId: 's1',
      crewId: 'big',
      name: 'B',
      start: '2026-03-12',
      end: '2026-03-21',
      progress: 0,
    },
  ],
};

describe('metrics', () => {
  it('weighs works by labour, not by count', () => {
    // A is finished, but it is 10 of 40 person-days.
    expect(overallProgress(data, '2026-03-11')).toEqual({ planned: 25, actual: 25 });
  });

  it('builds the actual curve from reports and stops it at today', () => {
    const log = [
      { workId: 'a', date: '2026-03-09', progress: 60 },
      { workId: 'a', date: '2026-03-04', progress: 20 },
    ];
    const curve = progressCurve(data, log, '2026-03-11');
    expect(curve.map(({ day, actual }) => [day, actual])).toEqual([
      ['2026-03-02', 0],
      ['2026-03-09', 15],
      ['2026-03-11', 15],
      ['2026-03-16', null],
      ['2026-03-21', null],
    ]);
    expect(curve.at(-1)?.planned).toBe(100);
  });

  it('counts only unfinished works inside the horizon as crew load', () => {
    expect(crewLoads(data, '2026-03-11')).toEqual([
      { id: 'big', name: 'Big', load: 71 },
      { id: 'small', name: 'Small', load: 0 },
    ]);
  });
});
