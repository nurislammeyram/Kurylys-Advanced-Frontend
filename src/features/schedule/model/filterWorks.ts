import type { IsoDay } from '@/shared/lib/date';
import type { Work } from '../types';
import { workStatus, type WorkStatus } from './work';

export interface WorkFilters {
  siteId: string | 'all';
  status: WorkStatus | 'all';
  query: string;
}

export const noFilters: WorkFilters = { siteId: 'all', status: 'all', query: '' };

export function filterWorks(works: Work[], filters: WorkFilters, day: IsoDay): Work[] {
  const query = filters.query.trim().toLowerCase();
  return works.filter(
    (work) =>
      (filters.siteId === 'all' || work.siteId === filters.siteId) &&
      (filters.status === 'all' || workStatus(work, day) === filters.status) &&
      work.name.toLowerCase().includes(query),
  );
}
