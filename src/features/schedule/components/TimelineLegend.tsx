import { statusLabels, type WorkStatus } from '../model/work';

const statuses: WorkStatus[] = ['done', 'onTrack', 'behind', 'upcoming'];

export function TimelineLegend() {
  return (
    <div className="legend">
      {statuses.map((status) => (
        <span key={status} className={`status-${status}`}>
          <span className="bar legend-bar">
            <span
              className="bar-done"
              style={{ width: status === 'done' ? '100%' : status === 'upcoming' ? 0 : '50%' }}
            />
          </span>
          {statusLabels[status]}
        </span>
      ))}
      <span className="legend-note">
        Solid is done, hatched remains. On plan, solid reaches today’s line.
      </span>
    </div>
  );
}
