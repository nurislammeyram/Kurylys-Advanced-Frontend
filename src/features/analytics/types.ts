import type { IsoDay } from '@/shared/lib/date';

/** One progress report. The log keeps every report, the schedule only the latest. */
export interface ProgressEntry {
  workId: string;
  date: IsoDay;
  progress: number;
}
