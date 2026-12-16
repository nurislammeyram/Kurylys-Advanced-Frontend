/** Public API of the analytics feature. It reads the schedule and never changes it. */
import { lazy } from 'react';

export const AnalyticsPage = lazy(() => import('./containers/AnalyticsPage'));

export { AnalyticsApiProvider } from './model/AnalyticsApiProvider';
export { createAnalyticsApi, type AnalyticsApi } from './api/analyticsApi';
