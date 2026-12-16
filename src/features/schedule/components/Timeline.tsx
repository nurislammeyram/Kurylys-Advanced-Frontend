import type { CSSProperties } from 'react';
import { formatDay, type IsoDay } from '@/shared/lib/date';
import type { TimelineScale } from '../model/timeline';
import { statusLabels, workStatus, type WorkStatus } from '../model/work';
import type { Site, Work } from '../types';

interface TimelineProps {
  sites: Site[];
  works: Work[];
  scale: TimelineScale;
  day: IsoDay;
  selectedId: string | null;
  savingIds: string[];
  onSelect: (id: string) => void;
}

const percent = ({ left, width }: { left: number; width: number }): CSSProperties => ({
  left: `${left}%`,
  width: `${width}%`,
});

/** The construction schedule. Solid fill is finished work, hatching is what remains. */
export function Timeline(props: TimelineProps) {
  const { sites, works, scale, day, selectedId, savingIds, onSelect } = props;
  const now = scale.place(day, day);

  return (
    <div className="timeline-scroll">
      <div className="timeline">
        <div className="timeline-head">
          <div className="timeline-names">Work</div>
          <div className="timeline-track" aria-hidden="true">
            {scale.months.map((month) => (
              <span key={month.day} className="month" style={percent(month)}>
                {month.width > 8 && month.label}
              </span>
            ))}
            {scale.weeks.map((week) => (
              <span key={week.day} className="week" style={percent(week)}>
                {week.label}
              </span>
            ))}
          </div>
        </div>

        <div className="timeline-body">
          <div className="timeline-grid" aria-hidden="true">
            {scale.weeks.map((week) => (
              <span key={week.day} style={percent(week)} />
            ))}
            <div className="plumb" style={{ left: `${now.left + now.width}%` }}>
              <span className="plumb-label">Today, {formatDay(day)}</span>
              <svg className="plumb-bob" viewBox="0 0 16 30">
                <path d="M1 0h14v8L8 29 1 8z" />
              </svg>
            </div>
          </div>

          {sites.map((site) => {
            const siteWorks = works.filter((work) => work.siteId === site.id);
            if (siteWorks.length === 0) return null;
            return (
              <section key={site.id} aria-label={site.name}>
                <h2 className="timeline-site">
                  {site.name} <span>{site.city}</span>
                </h2>
                {siteWorks.map((work) => (
                  <WorkRow
                    key={work.id}
                    work={work}
                    status={workStatus(work, day)}
                    place={scale.place(work.start, work.end)}
                    selected={work.id === selectedId}
                    saving={savingIds.includes(work.id)}
                    onSelect={onSelect}
                  />
                ))}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface WorkRowProps {
  work: Work;
  status: WorkStatus;
  place: { left: number; width: number };
  selected: boolean;
  saving: boolean;
  onSelect: (id: string) => void;
}

function WorkRow({ work, status, place, selected, saving, onSelect }: WorkRowProps) {
  return (
    <button
      type="button"
      className={`work-row status-${status}`}
      aria-pressed={selected}
      data-saving={saving}
      onClick={() => onSelect(work.id)}
    >
      <span className="timeline-names">{work.name}</span>
      <span className="timeline-track">
        <span className="bar" style={percent(place)}>
          <span className="bar-done" style={{ width: `${work.progress}%` }} />
        </span>
        <span className="bar-value" style={{ left: `${place.left + place.width}%` }}>
          {work.progress}%
        </span>
      </span>
      <span className="sr-only">
        {statusLabels[status]}, {formatDay(work.start)} to {formatDay(work.end)}
      </span>
    </button>
  );
}
