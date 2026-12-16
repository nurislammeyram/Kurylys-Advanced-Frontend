import type { FormEvent } from 'react';
import { addDays, type IsoDay } from '@/shared/lib/date';
import { Button, Field, InlineError } from '@/shared/ui';
import type { Crew, NewWork, Site } from '../types';

interface WorkFormProps {
  sites: Site[];
  crews: Crew[];
  day: IsoDay;
  pending: boolean;
  error: string | null;
  onSubmit: (work: NewWork) => void;
  onCancel: () => void;
}

export function WorkForm({ sites, crews, day, pending, error, onSubmit, onCancel }: WorkFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const start = String(form.get('start'));
    onSubmit({
      name: String(form.get('name')).trim(),
      siteId: String(form.get('siteId')),
      crewId: String(form.get('crewId')),
      start,
      end: addDays(start, Number(form.get('duration')) - 1),
    });
  }

  return (
    <form className="work-form" aria-label="New work" onSubmit={handleSubmit}>
      <Field label="Work">
        <input name="name" required autoFocus maxLength={60} placeholder="Window installation" />
      </Field>
      <Field label="Site">
        <select name="siteId">
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Crew">
        <select name="crewId">
          {crews.map((crew) => (
            <option key={crew.id} value={crew.id}>
              {crew.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Start">
        <input name="start" type="date" required defaultValue={addDays(day, 7)} />
      </Field>
      <Field label="Days">
        <input name="duration" type="number" required min={1} max={365} defaultValue={14} />
      </Field>
      <div className="form-actions">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? 'Adding' : 'Add work'}
        </Button>
        <Button variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
      </div>
      {error && <InlineError message={`The work was not added. ${error}`} />}
    </form>
  );
}
