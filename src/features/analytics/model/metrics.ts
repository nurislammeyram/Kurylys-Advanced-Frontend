import { plannedProgress, workStatus, type ScheduleData, type Work } from '@/features/schedule';
import { addDays, daysInclusive, type IsoDay } from '@/shared/lib/date';
import type { ProgressEntry } from '../types';

/** Pure calculations over the schedule. No React here, so they are tested directly. */

type Weigh = (work: Work) => number;

/** The weight of a work is its labour: crew size multiplied by days. */
function labourWeight({ crews }: ScheduleData): Weigh {
  const sizes = new Map(crews.map((crew) => [crew.id, crew.size]));
  return (work) => (sizes.get(work.crewId) ?? 1) * daysInclusive(work.start, work.end);
}

function weightedAverage(works: Work[], weigh: Weigh, value: (work: Work) => number): number {
  const total = works.reduce((sum, work) => sum + weigh(work), 0);
  if (total === 0) return 0;
  return works.reduce((sum, work) => sum + weigh(work) * value(work), 0) / total;
}

export interface CurvePoint {
  day: IsoDay;
  planned: number;
  /** null after today: the future has no reports yet. */
  actual: number | null;
}

/** Cumulative progress of all sites, planned and reported, one point per week plus today. */
export function progressCurve(data: ScheduleData, log: ProgressEntry[], day: IsoDay): CurvePoint[] {
  const { works } = data;
  if (works.length === 0) return [];
  const weigh = labourWeight(data);
  const first = works.reduce((min, work) => (work.start < min ? work.start : min), day);
  const last = works.reduce((max, work) => (work.end > max ? work.end : max), day);

  const days = new Set([day, last]);
  for (let d = first; d < last; d = addDays(d, 7)) days.add(d);

  const reports = new Map<string, ProgressEntry[]>();
  for (const entry of [...log].sort((a, b) => a.date.localeCompare(b.date)))
    reports.set(entry.workId, [...(reports.get(entry.workId) ?? []), entry]);
  const reportedBy = (work: Work, d: IsoDay) =>
    reports.get(work.id)?.findLast((entry) => entry.date <= d)?.progress ?? 0;

  return [...days].sort().map((d) => ({
    day: d,
    planned: weightedAverage(works, weigh, (work) => plannedProgress(work, d)),
    actual: d <= day ? weightedAverage(works, weigh, (work) => reportedBy(work, d)) : null,
  }));
}

export interface SiteSummary {
  id: string;
  name: string;
  planned: number;
  actual: number;
  behind: number;
  finish: IsoDay | null;
}

export function siteSummaries(data: ScheduleData, day: IsoDay): SiteSummary[] {
  const weigh = labourWeight(data);
  return data.sites.map((site) => {
    const works = data.works.filter((work) => work.siteId === site.id);
    return {
      id: site.id,
      name: site.name,
      planned: weightedAverage(works, weigh, (work) => plannedProgress(work, day)),
      actual: weightedAverage(works, weigh, (work) => work.progress),
      behind: works.filter((work) => workStatus(work, day) === 'behind').length,
      finish:
        works
          .map((work) => work.end)
          .sort()
          .at(-1) ?? null,
    };
  });
}

export interface CrewLoad {
  id: string;
  name: string;
  /** Booked days divided by available days. Above 100 the crew is needed in two places at once. */
  load: number;
}

export function crewLoads({ crews, works }: ScheduleData, day: IsoDay, horizon = 14): CrewLoad[] {
  const until = addDays(day, horizon - 1);
  return crews
    .map((crew) => {
      const booked = works
        .filter((work) => work.crewId === crew.id && work.progress < 100)
        .map((work) =>
          daysInclusive(work.start > day ? work.start : day, work.end < until ? work.end : until),
        )
        .reduce((sum, days) => sum + Math.max(0, days), 0);
      return { id: crew.id, name: crew.name, load: Math.round((booked / horizon) * 100) };
    })
    .sort((a, b) => b.load - a.load);
}

export function overallProgress(data: ScheduleData, day: IsoDay) {
  const weigh = labourWeight(data);
  return {
    planned: Math.round(weightedAverage(data.works, weigh, (work) => plannedProgress(work, day))),
    actual: Math.round(weightedAverage(data.works, weigh, (work) => work.progress)),
  };
}
