import { Check, Minus, X } from 'lucide-react';
import { useLongPress } from './useLongPress';

export type DayMarkProps = {
  state: 'yes' | 'auto' | 'no' | 'skip' | 'amount' | 'empty';
  /** La cantidad (estado `amount`). */
  text: string;
  met: boolean;
  hasNote: boolean;
  unit?: string;
  color: string;
  label: string;
  /** Con número de día se pinta como celda de calendario. */
  day?: number;
  highlight?: boolean;
  disabled?: boolean;
  onTap: () => void;
  onLongPress: () => void;
};

function Mark({ state, text, met, unit, color }: Pick<DayMarkProps, 'state' | 'text' | 'met' | 'unit' | 'color'>) {
  switch (state) {
    case 'yes':
      return <Check size={18} strokeWidth={3} style={{ color }} />;
    case 'auto':
      return <Check size={18} strokeWidth={2} style={{ color, opacity: 0.4 }} />;
    case 'no':
      return <X size={16} className="text-faint" />;
    case 'skip':
      return <Minus size={18} strokeWidth={3} style={{ color, opacity: 0.6 }} />;
    case 'amount':
      return (
        <span className={`flex flex-col items-center leading-none ${met ? '' : 'text-muted'}`} style={met ? { color } : undefined}>
          <span className="text-sm font-bold tabular-nums">{text}</span>
          {unit && <span className="max-w-[2.25rem] truncate text-[9px] opacity-70">{unit}</span>}
        </span>
      );
    case 'empty':
      return <span className="h-1 w-1 rounded-full bg-faint" />;
  }
}

/** El estado de un día: toque para marcar, pulsación larga para la nota. */
export function DayMark({ label, day, highlight, disabled, onTap, onLongPress, hasNote, ...mark }: DayMarkProps) {
  const handlers = useLongPress(onTap, onLongPress);
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      {...handlers}
      className={`no-callout relative flex w-full flex-col items-center justify-center rounded-lg hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-30 ${
        day === undefined ? 'h-11' : 'h-14 border'
      } ${highlight ? 'border-muted' : 'border-transparent'}`}
    >
      {day !== undefined && <span className="mb-0.5 text-[10px] leading-none text-faint">{day}</span>}
      <span className="flex h-6 items-center justify-center">
        <Mark {...mark} />
      </span>
      {hasNote && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-accent" />}
    </button>
  );
}
