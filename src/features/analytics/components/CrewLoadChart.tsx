import type { CrewLoad } from '../model/metrics';

/** Crew load for the next two weeks. The mark on each track is full capacity. */
export function CrewLoadChart({ loads }: { loads: CrewLoad[] }) {
  const max = Math.max(150, ...loads.map((crew) => crew.load));
  return (
    <ul className="loads">
      {loads.map((crew) => (
        <li key={crew.id} data-over={crew.load > 100}>
          <span className="load-name">{crew.name}</span>
          <span className="load-track">
            <span className="load-bar" style={{ width: `${(crew.load / max) * 100}%` }} />
            <span className="load-limit" style={{ left: `${(100 / max) * 100}%` }} />
          </span>
          <span className="load-value">
            {crew.load}%{crew.load > 100 && <small> overbooked</small>}
          </span>
        </li>
      ))}
    </ul>
  );
}
