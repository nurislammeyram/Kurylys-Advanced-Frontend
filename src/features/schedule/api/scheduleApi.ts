import type { HttpClient } from '@/shared/api/httpClient';
import type { NewWork, ScheduleData, Work, WorkPatch } from '../types';

export interface ScheduleApi {
  getSchedule(signal: AbortSignal): Promise<ScheduleData>;
  createWork(work: NewWork): Promise<Work>;
  updateWork(id: string, patch: WorkPatch): Promise<Work>;
  deleteWork(id: string): Promise<void>;
}

export const createScheduleApi = (http: HttpClient): ScheduleApi => ({
  getSchedule: (signal) => http.get('/schedule', signal),
  createWork: (work) => http.post('/works', work),
  updateWork: (id, patch) => http.patch(`/works/${id}`, patch),
  deleteWork: (id) => http.delete(`/works/${id}`),
});
