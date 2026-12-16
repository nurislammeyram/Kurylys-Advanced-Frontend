import { useState, type PointerEvent } from 'react';
import { useElementWidth } from '@/shared/hooks';
import { formatDay, toDayNumber, type IsoDay } from '@/shared/lib/date';
import type { CurvePoint } from '../model/metrics';

const HEIGHT = 300;
const PAD = { top: 16, right: 56, bottom: 28, left: 44 };

interface ProgressChartProps {
  points: CurvePoint[];
  day: IsoDay;
}

/** Plan and actual progress over time, drawn as plain SVG. */
export function ProgressChart({ points, day }: ProgressChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>(800);
  const [active, setActive] = useState<CurvePoint | null>(null);

  const first = toDayNumber(points[0].day);
  const last = toDayNumber(points[points.length - 1].day);
  const plotWidth = Math.max(1, width - PAD.left - PAD.right);
  const x = (d: IsoDay) => PAD.left + ((toDayNumber(d) - first) / (last - first || 1)) * plotWidth;
  const y = (value: number) => PAD.top + (1 - value / 100) * (HEIGHT - PAD.top - PAD.bottom);

  const line = (pick: (point: CurvePoint) => number | null) =>
    points
      .flatMap((point) => {
        const value = pick(point);
        return value === null ? [] : [`${x(point.day)},${y(value)}`];
      })
      .join(' ');

  const now = points.find((point) => point.day === day);
  const tickStep = Math.ceil(points.length / (width < 600 ? 4 : 8));

  function handleMove(event: PointerEvent<SVGSVGElement>) {
    const px = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setActive(
      points.reduce((best, point) =>
        Math.abs(x(point.day) - px) < Math.abs(x(best.day) - px) ? point : best,
      ),
    );
  }

  return (
    <div className="chart" ref={ref}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label="Planned and actual progress of all sites by week"
        onPointerMove={handleMove}
        onPointerLeave={() => setActive(null)}
      >
        {[0, 25, 50, 75, 100].map((value) => (
          <g key={value}>
            <line
              className="chart-grid"
              x1={PAD.left}
              x2={width - PAD.right}
              y1={y(value)}
              y2={y(value)}
            />
            <text className="chart-tick" x={PAD.left - 8} y={y(value) + 4} textAnchor="end">
              {value}%
            </text>
          </g>
        ))}
        {points
          .filter((point, i) => i % tickStep === 0 && point.day !== day)
          .map((point) => (
            <text
              key={point.day}
              className="chart-tick"
              x={x(point.day)}
              y={HEIGHT - 6}
              textAnchor="middle"
            >
              {formatDay(point.day)}
            </text>
          ))}

        <line className="chart-today" x1={x(day)} x2={x(day)} y1={PAD.top} y2={y(0)} />
        <path className="chart-bob" d={`M${x(day) - 5} ${y(0) - 4}h10v6l-5 12-5-12z`} />

        <polyline className="chart-plan" points={line((point) => point.planned)} />
        <polyline className="chart-actual" points={line((point) => point.actual)} />

        <text className="chart-label" x={width - PAD.right + 8} y={y(100) + 4}>
          Plan
        </text>
        {now?.actual != null && (
          <>
            <circle className="chart-dot" cx={x(day)} cy={y(now.actual)} r={5} />
            <text className="chart-label" x={x(day) + 12} y={y(now.actual) + 18}>
              Actual {Math.round(now.actual)}%
            </text>
          </>
        )}
        {active && (
          <line
            className="chart-cursor"
            x1={x(active.day)}
            x2={x(active.day)}
            y1={PAD.top}
            y2={y(0)}
          />
        )}
      </svg>
      {active && (
        <div
          className="chart-tooltip"
          style={{ left: Math.min(x(active.day) + 12, Math.max(0, width - 150)) }}
        >
          <strong>{formatDay(active.day)}</strong>
          <span>Plan {Math.round(active.planned)}%</span>
          {active.actual !== null && <span>Actual {Math.round(active.actual)}%</span>}
        </div>
      )}
    </div>
  );
}
