import { ArrowLeft, Pencil } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { navigate } from '../../../../app/router';
import { useAppStore } from '../../../../app/store-context';
import { addMonths, formatLong, formatShort, monthWeeks, startOfMonth } from '../../../../shared/domain/dates';
import { dayMark } from '../../../entries/domain/day-mark';
import { countEntries } from '../../../entries/domain/entry';
import type { Days } from '../../../entries/domain/entry';
import { habitStats } from '../../../entries/domain/stats';
import { displayColor } from '../../../habits/domain/colors';
import { goalLabel } from '../../../habits/domain/habit';
import type { Habit } from '../../../habits/domain/habit';
import { MonthCalendar } from '../components/MonthCalendar';
import { ScoreChart } from '../components/ScoreChart';

const iconButton = 'rounded-lg p-2 text-muted hover:bg-surface-2';
const card = 'mt-4 rounded-2xl border border-border bg-surface p-4';
const EMPTY: Days = {};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Tile({ label, value, color }: { label: string; value: ReactNode; color?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold" style={{ color }}>
        {value}
      </p>
    </div>
  );
}

function Detail({ habit }: { habit: Habit }) {
  const days = useAppStore((s) => s.entries[habit.id]) ?? EMPTY;
  const today = useAppStore((s) => s.today);
  const tapDay = useAppStore((s) => s.tapDay);
  const openEntrySheet = useAppStore((s) => s.openEntrySheet);
  const openHabitEditor = useAppStore((s) => s.openHabitEditor);
  const [month, setMonth] = useState(() => startOfMonth(today));
  const stats = useMemo(() => habitStats(habit, days, today), [habit, days, today]);
  const counts = countEntries(habit.kind, days);
  const color = displayColor(habit.color);
  const notes = Object.keys(days)
    .filter((date) => days[date]?.note)
    .sort()
    .reverse();

  return (
    <>
      <header className="flex items-center gap-2">
        <button type="button" aria-label="Volver" onClick={() => navigate({ name: 'today' })} className={`${iconButton} -ml-2`}>
          <ArrowLeft size={20} />
        </button>
        <h1 className="min-w-0 flex-1 break-words text-xl font-bold" style={{ color }}>
          {habit.name}
        </h1>
        <button type="button" aria-label="Editar hábito" onClick={() => openHabitEditor({ mode: 'edit', habitId: habit.id })} className={iconButton}>
          <Pencil size={18} />
        </button>
      </header>
      <p className="mt-1 text-sm text-muted">
        {goalLabel(habit)}
        {habit.archived && ' · Archivado'}
      </p>
      {habit.description && <p className="mt-1 whitespace-pre-line text-sm text-faint">{habit.description}</p>}

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Tile label="Puntuación" value={`${Math.round(stats.score * 100)} %`} color={color} />
        <Tile label="Racha actual" value={plural(stats.current, 'día', 'días')} />
        <Tile label="Mejor racha" value={plural(stats.longest, 'día', 'días')} />
      </div>

      <section className={card}>
        <h2 className="mb-2 text-sm font-semibold">Puntuación</h2>
        <ScoreChart points={stats.scores} color={color} />
      </section>

      <section className={card}>
        <MonthCalendar
          month={month}
          weeks={monthWeeks(month)}
          canGoForward={month < startOfMonth(today)}
          onMonth={(delta) => setMonth(addMonths(month, delta))}
          cell={(date) => {
            const { description, ...mark } = dayMark(habit, days[date], stats.values.get(date));
            return {
              ...mark,
              color,
              day: Number(date.slice(8)),
              highlight: date === today,
              disabled: date > today,
              label: `${formatLong(date)}: ${description}`,
              onTap: () => tapDay(habit.id, date),
              onLongPress: () => openEntrySheet({ habitId: habit.id, date }),
            };
          }}
        />
        <p className="mt-2 text-xs text-faint">Toca un día para marcarlo; mantén presionado para agregar una nota.</p>
      </section>

      {stats.best.length > 0 && (
        <section className={card}>
          <h2 className="mb-3 text-sm font-semibold">Mejores rachas</h2>
          <ul className="space-y-2">
            {stats.best.map((s) => (
              <li key={s.start} className="flex items-center gap-2 text-xs">
                <span className="w-32 shrink-0 text-muted">
                  {formatShort(s.start, today)} – {formatShort(s.end, today)}
                </span>
                <span className="h-3 flex-1">
                  <span
                    className="block h-full min-w-[4px] rounded-r"
                    style={{ width: `${(s.length / stats.longest) * 100}%`, backgroundColor: color }}
                  />
                </span>
                <span className="w-8 text-right tabular-nums">{s.length}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={card}>
        <h2 className="text-sm font-semibold">Registros</h2>
        <p className="mt-1 text-sm text-muted">
          {habit.kind === 'boolean'
            ? `${counts.yes} sí · ${plural(counts.skip, 'omitido', 'omitidos')} · ${counts.no} no`
            : `${plural(counts.amount, 'día con cantidad', 'días con cantidad')} · ${plural(counts.skip, 'omitido', 'omitidos')}`}
        </p>
        {notes.length > 0 && (
          <ul className="mt-3 space-y-1.5 text-sm">
            {notes.slice(0, 20).map((date) => (
              <li key={date} className="flex gap-3">
                <span className="w-24 shrink-0 text-faint">{formatShort(date, today)}</span>
                <span className="min-w-0 whitespace-pre-line break-words">{days[date]?.note}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export function DetailPage({ habitId }: { habitId: string }) {
  const habit = useAppStore((s) => s.habits.find((h) => h.id === habitId));
  const loaded = useAppStore((s) => s.loaded.habits);
  const missing = loaded && !habit;

  // El hábito se borró (o el enlace es viejo): de vuelta a la lista.
  useEffect(() => {
    if (missing) navigate({ name: 'today' });
  }, [missing]);

  return habit ? <Detail key={habit.id} habit={habit} /> : null;
}
