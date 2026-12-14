import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMonthYear } from '../../../../shared/domain/dates';
import type { DateKey } from '../../../../shared/domain/dates';
import { DayMark } from '../../../../shared/ui/DayMark';
import type { DayMarkProps } from '../../../../shared/ui/DayMark';

export type MonthCalendarProps = {
  month: DateKey;
  weeks: (DateKey | null)[][];
  canGoForward: boolean;
  onMonth: (delta: -1 | 1) => void;
  cell: (date: DateKey) => DayMarkProps;
};

const WEEKDAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const arrow = 'rounded-lg p-2 text-muted hover:bg-surface-2 disabled:opacity-20';

export function MonthCalendar({ month, weeks, canGoForward, onMonth, cell }: MonthCalendarProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Mes anterior" onClick={() => onMonth(-1)} className={arrow}>
          <ChevronLeft size={18} />
        </button>
        <h2 className="text-sm font-semibold">{formatMonthYear(month)}</h2>
        <button type="button" aria-label="Mes siguiente" disabled={!canGoForward} onClick={() => onMonth(1)} className={arrow}>
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] text-faint" aria-hidden="true">
        {WEEKDAYS.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-0.5">
        {weeks.flat().map((date, i) => (date ? <DayMark key={date} {...cell(date)} /> : <span key={`empty_${i}`} />))}
      </div>
    </div>
  );
}
