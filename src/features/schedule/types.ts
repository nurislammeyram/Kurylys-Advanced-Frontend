import type { IsoDay } from '@/shared/lib/date';

export interface Site {
  id: string;
  name: string;
  city: string;
}

export interface Crew {
  id: string;
  name: string;
  /** Number of people. */
  size: number;
}

/** One line of the construction schedule. */
export interface Work {
  id: string;
  siteId: string;
  crewId: string;
  name: string;
  start: IsoDay;
  /** Last working day, included in the duration. */
  end: IsoDay;
  /** Reported progress, 0 to 100. */
  progress: number;
}

export type NewWork = Omit<Work, 'id' | 'progress'>;
export type WorkPatch = Partial<Pick<Work, 'start' | 'end' | 'progress'>>;

export interface ScheduleData {
  sites: Site[];
  crews: Crew[];
  works: Work[];
}

/** What the feature announces to the rest of the application. */
export interface ScheduleEvents {
  'work:created': { work: Work; site: Site | undefined };
  'work:finished': { work: Work; site: Site | undefined };
}
