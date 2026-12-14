/* Puntuación a lo largo del tiempo: una sola serie, con cruz y etiqueta al pasar
   el dedo. El SVG se estira (`preserveAspectRatio="none"`); los textos y el
   punto van en HTML para no deformarse. */

import { useState } from 'react';
import type { PointerEvent } from 'react';
import { formatMonthShort, formatMonthYear, formatShort } from '../../../../shared/domain/dates';
import type { DateKey } from '../../../../shared/domain/dates';

export type ScoreChartProps = {
  points: readonly { date: DateKey; score: number }[];
  color: string;
};

const RANGES = [
  { label: '3 meses', days: 91 },
  { label: '1 año', days: 365 },
  { label: 'Todo', days: Infinity },
];
const GRID = [0, 25, 50, 75, 100];
const MAX_LABELS = 6;

const percent = (score: number) => `${Math.round(score * 100)} %`;

export function ScoreChart({ points, color }: ScoreChartProps) {
  const [days, setDays] = useState(91);
  const [hover, setHover] = useState<number | null>(null);
  const shown = points.slice(-Math.min(days, points.length));
  const last = shown.length - 1;
  const x = (i: number) => (last > 0 ? (i / last) * 100 : 100);
  const y = (score: number) => 100 - score * 100;

  const line = shown.map((p, i) => `${x(i)},${y(p.score)}`).join(' ');
  const months = shown.flatMap((p, i) => (p.date.endsWith('-01') ? [{ date: p.date, i }] : []));
  const step = Math.max(1, Math.ceil(months.length / MAX_LABELS));
  const labels = months.filter((m, i) => i % step === 0 && x(m.i) <= 92);
  // El último valor de cada mes, del más nuevo al más viejo.
  const byMonth = [...new Map(points.map((p) => [p.date.slice(0, 7), p])).values()].reverse();

  // El índice puede quedar fuera si cambia el rango con el dedo encima.
  const index = hover === null ? null : Math.min(hover, last);
  const active = index === null ? null : shown[index];
  const marker = shown[index ?? last];

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (box.width) setHover(Math.round(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * last));
  };

  return (
    <div>
      <div className="mb-4 flex gap-1.5">
        {RANGES.map((r) => (
          <button
            key={r.label}
            type="button"
            aria-pressed={days === r.days}
            onClick={() => {
              setDays(r.days);
              setHover(null);
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs ${days === r.days ? 'border-muted text-fg' : 'border-border text-faint'}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <div className="relative h-40 w-7 text-right text-[10px] tabular-nums text-faint">
          {GRID.map((g) => (
            <span key={g} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - g}%` }}>
              {g}
            </span>
          ))}
        </div>
        <div
          className="relative h-40 flex-1 touch-pan-y"
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setHover(null)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible" role="img" aria-label="Gráfica de puntuación">
            {GRID.map((g) => (
              <line key={g} x1="0" x2="100" y1={100 - g} y2={100 - g} stroke="var(--border)" vectorEffect="non-scaling-stroke" />
            ))}
            {last > 0 && (
              <>
                <polygon points={`0,100 ${line} 100,100`} fill={color} opacity="0.12" />
                <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </>
            )}
          </svg>
          {marker && (
            <span
              className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ left: `${x(index ?? last)}%`, top: `${y(marker.score)}%`, backgroundColor: color, boxShadow: '0 0 0 2px var(--surface)' }}
            />
          )}
          {active && index !== null && (
            <>
              <span className="pointer-events-none absolute inset-y-0 w-px bg-muted opacity-50" style={{ left: `${x(index)}%` }} />
              <span
                className="pointer-events-none absolute -top-1 whitespace-nowrap rounded-md border border-border bg-surface-2 px-2 py-0.5 text-xs"
                style={{ left: `${x(index)}%`, transform: `translate(-${x(index)}%, -100%)` }}
              >
                {formatShort(active.date, points[points.length - 1]!.date)} · <strong>{percent(active.score)}</strong>
              </span>
            </>
          )}
        </div>
      </div>
      <div className="relative ml-9 mt-1 h-4 text-[10px] uppercase text-faint" aria-hidden="true">
        {labels.map((m) => (
          <span key={m.date} className="absolute" style={{ left: `${x(m.i)}%` }}>
            {m.date.slice(5, 7) === '01' ? m.date.slice(0, 4) : formatMonthShort(m.date)}
          </span>
        ))}
      </div>

      <details className="mt-2 text-xs text-muted">
        <summary className="cursor-pointer">Ver por mes</summary>
        <table className="mt-2 w-full">
          <tbody>
            {byMonth.map((p) => (
              <tr key={p.date} className="border-b border-border">
                <td className="py-1">{formatMonthYear(p.date)}</td>
                <td className="py-1 text-right tabular-nums">{percent(p.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
