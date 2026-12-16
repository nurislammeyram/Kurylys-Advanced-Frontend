import type { HttpClient } from '@/shared/api/httpClient';
import type { ProgressEntry } from '../types';

export interface AnalyticsApi {
  getProgressLog(signal: AbortSignal): Promise<ProgressEntry[]>;
}

export const createAnalyticsApi = (http: HttpClient): AnalyticsApi => ({
  getProgressLog: (signal) => http.get('/progress-log', signal),
});
