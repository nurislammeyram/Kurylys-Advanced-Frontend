import { daysInclusive, type IsoDay } from '@/shared/lib/date';
import type { Work } from '../types';

export type WorkStatus = 'done' | 'onTrack' | 'behind' | 'upcoming';

export const statusLabels: Record<WorkStatus, string> = {
  done: 'Finished',
  onTrack: 'On track',
  behind: 'Behind plan',
  upcoming: 'Not started',
};

/** Reports come once a week, so a small gap to the plan is normal. */
const TOLERANCE_POINTS = 10;

/** Progress the work should have by the end of the given day if it goes evenly, 0 to 100. */
export function plannedProgress(work: Pick<Work, 'start' | 'end'>, day: IsoDay): number {
  const share = daysInclusive(work.start, day) / daysInclusive(work.start, work.end);
  return Math.min(1, Math.max(0, share)) * 100;
}

export function workStatus(work: Work, day: IsoDay): WorkStatus {
  if (work.progress >= 100) return 'done';
  if (day > work.end || plannedProgress(work, day) - work.progress > TOLERANCE_POINTS)
    return 'behind';
  if (day < work.start && work.progress === 0) return 'upcoming';
  return 'onTrack';
}
