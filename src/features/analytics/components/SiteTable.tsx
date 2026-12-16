import { formatFullDay } from '@/shared/lib/date';
import type { SiteSummary } from '../model/metrics';

export function SiteTable({ sites }: { sites: SiteSummary[] }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">Site</th>
            <th scope="col" className="number">
              Plan
            </th>
            <th scope="col" className="number">
              Actual
            </th>
            <th scope="col" className="number">
              Works behind
            </th>
            <th scope="col" className="number">
              Finish
            </th>
          </tr>
        </thead>
        <tbody>
          {sites.map((site) => (
            <tr key={site.id}>
              <th scope="row">{site.name}</th>
              <td className="number">{Math.round(site.planned)}%</td>
              <td className="number">{Math.round(site.actual)}%</td>
              <td className="number" data-alert={site.behind > 0}>
                {site.behind}
              </td>
              <td className="number">{site.finish ? formatFullDay(site.finish) : 'No works'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
