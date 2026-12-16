import { addDays, daysInclusive, today, toDayNumber } from '../src/shared/lib/date.ts';

/**
 * Seed data. All dates are offsets from the day the server starts,
 * so the demo always shows a project that is in full swing.
 */
const START = today();

export const user = {
  id: 'u1',
  email: 'nurislam@kurylys.test',
  name: 'Nurislam Meiramov',
  position: 'Planning engineer',
  phone: '+7 700 000 00 00',
};
export const password = 'demo1234';

const sites = [
  { id: 's1', name: 'School for 900 pupils', city: 'Astana' },
  { id: 's2', name: 'Riverside housing, block B', city: 'Astana' },
  { id: 's3', name: 'Cold storage warehouse', city: 'Kosshy' },
];

const crews = [
  { id: 'c1', name: 'Earthworks', size: 8 },
  { id: 'c2', name: 'Concrete crew A', size: 14 },
  { id: 'c3', name: 'Concrete crew B', size: 12 },
  { id: 'c4', name: 'Masonry', size: 10 },
  { id: 'c5', name: 'Steel and roofing', size: 9 },
  { id: 'c6', name: 'Wiring and plumbing', size: 7 },
];

/** [site, crew, name, start offset, duration in days, progress] */
const plan: [string, string, string, number, number, number][] = [
  ['s1', 'c1', 'Excavation', -56, 14, 100],
  ['s1', 'c2', 'Foundation slab', -42, 21, 100],
  ['s1', 'c2', 'Frame, floors 1 to 3', -21, 35, 60],
  ['s1', 'c4', 'Brick infill walls', -7, 32, 10],
  ['s1', 'c6', 'Wiring and plumbing', 14, 35, 0],
  ['s1', 'c5', 'Roof deck and membrane', 18, 21, 0],
  ['s2', 'c1', 'Piling', -49, 21, 100],
  ['s2', 'c3', 'Basement walls', -28, 14, 100],
  ['s2', 'c3', 'Frame, floors 1 to 5', -14, 49, 12],
  ['s2', 'c4', 'Brick infill walls', 25, 28, 0],
  ['s2', 'c6', 'Risers and mains', 30, 28, 0],
  ['s3', 'c1', 'Site levelling', -35, 10, 100],
  ['s3', 'c2', 'Column footings', -24, 14, 100],
  ['s3', 'c5', 'Steel frame', -10, 21, 55],
  ['s3', 'c2', 'Floor slab', 5, 14, 0],
  ['s3', 'c5', 'Sandwich panel cladding', 11, 18, 0],
  ['s3', 'c6', 'Refrigeration units', 24, 14, 0],
];

const works = plan.map(([siteId, crewId, name, offset, duration, progress], index) => ({
  id: `w${index + 1}`,
  siteId,
  crewId,
  name,
  start: addDays(START, offset),
  end: addDays(START, offset + duration - 1),
  progress,
}));

export type Work = (typeof works)[number];
export interface ProgressEntry {
  workId: string;
  date: string;
  progress: number;
}

/** Weekly reports for each started work, rising evenly to its current progress. */
function progressHistory(work: Work): ProgressEntry[] {
  if (work.progress === 0) return [];
  const last = toDayNumber(work.end) < toDayNumber(START) ? work.end : START;
  const days = daysInclusive(work.start, last);
  const reports = Math.max(1, Math.ceil(days / 7));
  return Array.from({ length: reports }, (_, i) => {
    const share = (i + 1) / reports;
    return {
      workId: work.id,
      date: addDays(work.start, Math.round(days * share) - 1),
      progress: Math.round(work.progress * share),
    };
  });
}

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

export function createDatabase() {
  return {
    user: { ...user },
    sites,
    crews,
    works: structuredClone(works),
    progressLog: works.flatMap(progressHistory),
    notifications: [
      {
        id: 'n1',
        tone: 'warning',
        title: 'Riverside housing is behind plan',
        body: 'The frame should be about a third done. The last report says 12%.',
        createdAt: hoursAgo(3),
        read: false,
      },
      {
        id: 'n2',
        tone: 'info',
        title: 'Concrete delivery moved to 08:00',
        body: 'The supplier confirmed the new time for the school site.',
        createdAt: hoursAgo(26),
        read: false,
      },
      {
        id: 'n3',
        tone: 'success',
        title: 'Column footings accepted',
        body: 'Technical supervision signed the report for the warehouse.',
        createdAt: hoursAgo(75),
        read: true,
      },
    ],
  };
}
