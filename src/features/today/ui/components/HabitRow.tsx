import { ChevronDown, ChevronUp } from 'lucide-react';
import { DayMark } from '../../../../shared/ui/DayMark';
import type { DayMarkProps } from '../../../../shared/ui/DayMark';
import { ScoreRing } from '../../../../shared/ui/ScoreRing';

export type HabitRowProps = {
  name: string;
  color: string;
  score: number;
  cellWidth: number;
  days: (DayMarkProps & { date: string })[];
  onOpen: () => void;
  /** En modo ordenar, las flechas reemplazan a los días. */
  reorder?: { up?: () => void; down?: () => void };
};

const arrow = 'rounded-lg p-2.5 text-muted hover:bg-surface-2 disabled:opacity-20';

export function HabitRow({ name, color, score, cellWidth, days, onOpen, reorder }: HabitRowProps) {
  return (
    <li className="flex min-h-[3.25rem] items-center gap-2 border-b border-border">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2.5 self-stretch py-2 text-left">
        <ScoreRing value={score} color={color} />
        <span className="line-clamp-2 break-words text-sm font-medium" style={{ color }}>
          {name}
        </span>
      </button>
      {reorder ? (
        <div className="flex">
          <button type="button" aria-label={`Subir ${name}`} disabled={!reorder.up} onClick={reorder.up} className={arrow}>
            <ChevronUp size={18} />
          </button>
          <button type="button" aria-label={`Bajar ${name}`} disabled={!reorder.down} onClick={reorder.down} className={arrow}>
            <ChevronDown size={18} />
          </button>
        </div>
      ) : (
        <div className="flex shrink-0">
          {days.map(({ date, ...mark }) => (
            <div key={date} style={{ width: cellWidth }}>
              <DayMark {...mark} />
            </div>
          ))}
        </div>
      )}
    </li>
  );
}
