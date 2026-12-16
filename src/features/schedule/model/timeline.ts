import { addDays, daysInclusive, formatMonth, toDayNumber, type IsoDay } from '@/shared/lib/date';
import type { Work } from '../types';

/** Days since Monday, 0 to 6. Day 0 of the Unix epoch was a Thursday. */
const weekday = (day: IsoDay) => (toDayNumber(day) + 3) % 7;

export interface TimelineSegment {
  day: IsoDay;
  label: string;
  left: number;
  width: number;
}

export interface TimelineScale {
  weeks: TimelineSegment[];
  months: TimelineSegment[];
  /** Left edge and width of a range, in percent of the whole timeline. */
  place(start: IsoDay, end: IsoDay): { left: number; width: number };
}

/** Maps calendar days to horizontal positions. The range is widened to whole weeks. */
export function createTimelineScale(works: Work[], day: IsoDay): TimelineScale {
  const starts = [day, ...works.map((work) => work.start)].sort();
  const ends = [day, ...works.map((work) => work.end)].sort();
  const first = addDays(starts[0], -weekday(starts[0]));
  const lastDay = ends[ends.length - 1];
  const last = addDays(lastDay, 6 - weekday(lastDay));
  const total = daysInclusive(first, last);

  const place = (start: IsoDay, end: IsoDay) => ({
    left: ((toDayNumber(start) - toDayNumber(first)) / total) * 100,
    width: (daysInclusive(start, end) / total) * 100,
  });

  const weeks: TimelineSegment[] = [];
  for (let monday = first; monday <= last; monday = addDays(monday, 7))
    weeks.push({
      day: monday,
      label: String(Number(monday.slice(8))),
      ...place(monday, addDays(monday, 6)),
    });

  const months: TimelineSegment[] = [];
  for (let start = first; start <= last;) {
    const nextMonth = addDays(`${start.slice(0, 7)}-01`, 32).slice(0, 7) + '-01';
    const end = nextMonth > last ? last : addDays(nextMonth, -1);
    months.push({ day: start, label: formatMonth(start), ...place(start, end) });
    start = nextMonth;
  }

  return { weeks, months, place };
}
