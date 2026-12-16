import { useMemo } from 'react';
import { useSchedule, useScheduleActions, type ScheduleData } from '@/features/schedule';
import { useAsyncData, usePageTitle } from '@/shared/hooks';
import { today } from '@/shared/lib/date';
import { AsyncView } from '@/shared/ui';
import { CrewLoadChart } from '../components/CrewLoadChart';
import { ProgressChart } from '../components/ProgressChart';
import { SiteTable } from '../components/SiteTable';
import { useAnalyticsApi } from '../model/AnalyticsApiProvider';
import { crewLoads, overallProgress, progressCurve, siteSummaries } from '../model/metrics';

export default function AnalyticsPage() {
  usePageTitle('Analytics');
  const { data } = useSchedule();
  const { reload } = useScheduleActions();
  return (
    <AsyncView state={data} subject="the schedule" onRetry={reload}>
      {(schedule) => <AnalyticsReport schedule={schedule} />}
    </AsyncView>
  );
}

function headline({ planned, actual }: { planned: number; actual: number }) {
  const gap = planned - actual;
  if (gap === 0) return 'The sites are exactly on plan';
  return `The sites are ${Math.abs(gap)} ${Math.abs(gap) === 1 ? 'point' : 'points'} ${gap > 0 ? 'behind' : 'ahead of'} plan`;
}

function AnalyticsReport({ schedule }: { schedule: ScheduleData }) {
  const api = useAnalyticsApi();
  const { state: log, reload } = useAsyncData(api.getProgressLog);
  const day = today();
  const { overall, sites, loads } = useMemo(
    () => ({
      overall: overallProgress(schedule, day),
      sites: siteSummaries(schedule, day),
      loads: crewLoads(schedule, day),
    }),
    [schedule, day],
  );

  if (schedule.works.length === 0)
    return <p className="empty">Add works to the schedule to see analytics.</p>;

  return (
    <div className="page analytics">
      <header>
        <h1>{headline(overall)}</h1>
        <p className="page-lead">
          {overall.actual}% of the work is done. By today the plan asks for {overall.planned}%.
        </p>
      </header>

      <section>
        <h2>Progress of all sites</h2>
        <AsyncView state={log} subject="progress reports" onRetry={reload}>
          {(entries) => <ProgressChart points={progressCurve(schedule, entries, day)} day={day} />}
        </AsyncView>
      </section>

      <div className="analytics-columns">
        <section>
          <h2>Sites</h2>
          <SiteTable sites={sites} />
        </section>
        <section>
          <h2>Crew load, next 14 days</h2>
          <CrewLoadChart loads={loads} />
        </section>
      </div>
    </div>
  );
}
