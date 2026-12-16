import { useMemo, useState } from 'react';
import { useDebouncedValue, useSubmit } from '@/shared/hooks';
import { today } from '@/shared/lib/date';
import { Button, InlineError } from '@/shared/ui';
import { ScheduleToolbar } from '../components/ScheduleToolbar';
import { Timeline } from '../components/Timeline';
import { TimelineLegend } from '../components/TimelineLegend';
import { WorkDetails } from '../components/WorkDetails';
import { WorkForm } from '../components/WorkForm';
import { filterWorks, noFilters } from '../model/filterWorks';
import { useSchedule, useScheduleActions } from '../model/ScheduleProvider';
import { createTimelineScale } from '../model/timeline';
import type { ScheduleData } from '../types';

/** Connects the loaded schedule to its presenters: filters, selection, form and saving. */
export function ScheduleWorkspace({ schedule }: { schedule: ScheduleData }) {
  const { sites, crews, works } = schedule;
  const { saving, saveError } = useSchedule();
  const { createWork, updateWork, deleteWork, dismissSaveError } = useScheduleActions();
  const creation = useSubmit(createWork);

  const [filters, setFilters] = useState(noFilters);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const day = today();
  const query = useDebouncedValue(filters.query);
  const visible = useMemo(
    () => filterWorks(works, { siteId: filters.siteId, status: filters.status, query }, day),
    [works, filters.siteId, filters.status, query, day],
  );
  // The scale depends on all works, so bars do not jump when a filter changes.
  const scale = useMemo(() => createTimelineScale(works, day), [works, day]);

  const siteOf = (id: string) => sites.find((site) => site.id === id);
  const selected = works.find((work) => work.id === selectedId);

  return (
    <div className="page page-wide">
      <header className="page-header">
        <h1>Schedule</h1>
        <ScheduleToolbar
          sites={sites}
          filters={filters}
          onChange={(patch) => setFilters((current) => ({ ...current, ...patch }))}
        />
        {!formOpen && (
          <Button variant="primary" onClick={() => setFormOpen(true)}>
            New work
          </Button>
        )}
      </header>

      {formOpen && (
        <WorkForm
          sites={sites}
          crews={crews}
          day={day}
          pending={creation.pending}
          error={creation.error}
          onSubmit={async (work) => {
            if (await creation.submit(work, siteOf(work.siteId))) setFormOpen(false);
          }}
          onCancel={() => setFormOpen(false)}
        />
      )}
      {saveError && (
        <InlineError
          message={`The change was not saved, so the previous value is back. ${saveError}`}
          onDismiss={dismissSaveError}
        />
      )}

      <div className="workspace" data-details={Boolean(selected)}>
        <div>
          {visible.length > 0 ? (
            <Timeline
              sites={sites}
              works={visible}
              scale={scale}
              day={day}
              selectedId={selectedId}
              savingIds={Object.keys(saving)}
              onSelect={setSelectedId}
            />
          ) : (
            <div className="empty">
              <p>No works match these filters.</p>
              <Button onClick={() => setFilters(noFilters)}>Show all works</Button>
            </div>
          )}
          <TimelineLegend />
        </div>
        {selected && (
          <WorkDetails
            key={selected.id}
            work={selected}
            site={siteOf(selected.siteId)}
            crew={crews.find((crew) => crew.id === selected.crewId)}
            day={day}
            saving={selected.id in saving}
            onUpdate={(patch) => updateWork(selected, patch, siteOf(selected.siteId))}
            onDelete={async () => {
              if (await deleteWork(selected.id)) setSelectedId(null);
            }}
            onClose={() => setSelectedId(null)}
          />
        )}
      </div>
    </div>
  );
}
