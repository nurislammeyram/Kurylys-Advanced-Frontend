import type { WorkFilters } from '../model/filterWorks';
import { statusLabels, type WorkStatus } from '../model/work';
import type { Site } from '../types';

interface ScheduleToolbarProps {
  sites: Site[];
  filters: WorkFilters;
  onChange: (patch: Partial<WorkFilters>) => void;
}

export function ScheduleToolbar({ sites, filters, onChange }: ScheduleToolbarProps) {
  return (
    <div className="toolbar" role="search">
      <input
        type="search"
        aria-label="Find a work"
        placeholder="Find a work"
        value={filters.query}
        onChange={(e) => onChange({ query: e.target.value })}
      />
      <select
        aria-label="Site"
        value={filters.siteId}
        onChange={(e) => onChange({ siteId: e.target.value })}
      >
        <option value="all">All sites</option>
        {sites.map((site) => (
          <option key={site.id} value={site.id}>
            {site.name}
          </option>
        ))}
      </select>
      <select
        aria-label="Status"
        value={filters.status}
        onChange={(e) => onChange({ status: e.target.value as WorkStatus | 'all' })}
      >
        <option value="all">Any status</option>
        {Object.entries(statusLabels).map(([status, label]) => (
          <option key={status} value={status}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
