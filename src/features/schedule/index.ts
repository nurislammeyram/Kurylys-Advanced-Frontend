/**
 * Public API of the schedule feature. Other modules may import only from here:
 * read access to the schedule, the domain rules, and the events it announces.
 */
import { lazy } from 'react';

export const SchedulePage = lazy(() => import('./containers/SchedulePage'));

export { ScheduleProvider, useSchedule, useScheduleActions } from './model/ScheduleProvider';
export { createScheduleApi, type ScheduleApi } from './api/scheduleApi';
export { plannedProgress, workStatus, type WorkStatus } from './model/work';
export type { Crew, ScheduleData, ScheduleEvents, Site, Work } from './types';
