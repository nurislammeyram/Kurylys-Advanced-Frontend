import { usePageTitle } from '@/shared/hooks';
import { AsyncView } from '@/shared/ui';
import { useSchedule, useScheduleActions } from '../model/ScheduleProvider';
import { ScheduleWorkspace } from './ScheduleWorkspace';

export default function SchedulePage() {
  usePageTitle('Schedule');
  const { data } = useSchedule();
  const { reload } = useScheduleActions();
  return (
    <AsyncView state={data} subject="the schedule" onRetry={reload}>
      {(schedule) => <ScheduleWorkspace schedule={schedule} />}
    </AsyncView>
  );
}
