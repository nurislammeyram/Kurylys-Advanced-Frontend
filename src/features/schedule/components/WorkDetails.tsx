import { useState } from 'react';
import { addDays, daysInclusive, formatFullDay, type IsoDay } from '@/shared/lib/date';
import { Button } from '@/shared/ui';
import { plannedProgress, statusLabels, workStatus } from '../model/work';
import type { Crew, Site, Work, WorkPatch } from '../types';

interface WorkDetailsProps {
  work: Work;
  site: Site | undefined;
  crew: Crew | undefined;
  day: IsoDay;
  saving: boolean;
  onUpdate: (patch: WorkPatch) => void;
  onDelete: () => void;
  onClose: () => void;
}

const shifts = [
  { days: -7, label: '1 week earlier' },
  { days: -1, label: '1 day earlier' },
  { days: 1, label: '1 day later' },
  { days: 7, label: '1 week later' },
];

export function WorkDetails(props: WorkDetailsProps) {
  const { work, site, crew, day, saving, onUpdate, onDelete, onClose } = props;
  // null means "not edited": the slider then follows the saved value, including a rollback.
  const [draft, setDraft] = useState<number | null>(null);
  const progress = draft ?? work.progress;
  const status = workStatus(work, day);

  return (
    <aside className="details" aria-label="Selected work">
      <header>
        <h2>{work.name}</h2>
        <Button variant="quiet" onClick={onClose}>
          Close
        </Button>
      </header>

      <dl>
        <dt>Status</dt>
        <dd className={`status-text status-${status}`}>{statusLabels[status]}</dd>
        <dt>Site</dt>
        <dd>{site?.name ?? 'Unknown site'}</dd>
        <dt>Crew</dt>
        <dd>{crew ? `${crew.name}, ${crew.size} people` : 'No crew'}</dd>
        <dt>Start</dt>
        <dd>{formatFullDay(work.start)}</dd>
        <dt>End</dt>
        <dd>{formatFullDay(work.end)}</dd>
        <dt>Duration</dt>
        <dd>{daysInclusive(work.start, work.end)} days</dd>
      </dl>

      <div className="details-block">
        <label htmlFor="progress">
          Progress <output htmlFor="progress">{progress}%</output>
        </label>
        <input
          id="progress"
          type="range"
          min={0}
          max={100}
          step={5}
          value={progress}
          disabled={saving}
          onChange={(e) => setDraft(Number(e.target.value))}
        />
        <p className="field-hint">
          The plan for today is {Math.round(plannedProgress(work, day))}%.
        </p>
        <Button
          variant="primary"
          disabled={saving || progress === work.progress}
          onClick={() => {
            onUpdate({ progress });
            setDraft(null);
          }}
        >
          {saving ? 'Saving' : 'Save progress'}
        </Button>
      </div>

      <div className="details-block">
        <h3>Move dates</h3>
        <div className="shift-grid">
          {shifts.map(({ days, label }) => (
            <Button
              key={days}
              disabled={saving}
              onClick={() =>
                onUpdate({ start: addDays(work.start, days), end: addDays(work.end, days) })
              }
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <Button variant="danger" disabled={saving} onClick={onDelete}>
        Delete work
      </Button>
    </aside>
  );
}
