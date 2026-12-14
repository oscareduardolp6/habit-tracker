import { ArrowUpDown, Check, ListChecks, Plus, Settings } from 'lucide-react';
import { useMemo, useState } from 'react';
import { navigate } from '../../../../app/router';
import { useAppStore } from '../../../../app/store-context';
import { addDays, formatLong, formatWeekday } from '../../../../shared/domain/dates';
import { EmptyState } from '../../../../shared/ui/EmptyState';
import { PageHeader } from '../../../../shared/ui/PageHeader';
import { dayMark } from '../../../entries/domain/day-mark';
import { habitStats } from '../../../entries/domain/stats';
import { displayColor } from '../../../habits/domain/colors';
import { HabitRow } from '../components/HabitRow';

const iconButton = 'rounded-lg p-2 text-muted hover:bg-surface-2';

export function TodayPage() {
  const habits = useAppStore((s) => s.habits);
  const entries = useAppStore((s) => s.entries);
  const today = useAppStore((s) => s.today);
  const daysShown = useAppStore((s) => s.settings.daysShown);
  const loaded = useAppStore((s) => s.loaded.habits && s.loaded.entries);
  const tapDay = useAppStore((s) => s.tapDay);
  const openEntrySheet = useAppStore((s) => s.openEntrySheet);
  const openHabitEditor = useAppStore((s) => s.openHabitEditor);
  const moveHabit = useAppStore((s) => s.moveHabit);
  const [ordering, setOrdering] = useState(false);

  // En orden cronológico: hoy queda a la derecha.
  const dates = useMemo(
    () => Array.from({ length: daysShown }, (_, i) => addDays(today, i + 1 - daysShown)),
    [today, daysShown],
  );
  const rows = useMemo(
    () =>
      habits
        .filter((h) => !h.archived)
        .map((habit) => {
          const days = entries[habit.id] ?? {};
          return { habit, days, ...habitStats(habit, days, today) };
        }),
    [habits, entries, today],
  );
  const cellWidth = daysShown > 5 ? 34 : 40;

  return (
    <>
      <PageHeader
        title="Hábitos"
        subtitle={formatLong(today)}
        actions={
          <>
            {rows.length > 1 && (
              <button
                type="button"
                aria-label={ordering ? 'Terminar de ordenar' : 'Ordenar'}
                aria-pressed={ordering}
                onClick={() => setOrdering(!ordering)}
                className={iconButton}
              >
                {ordering ? <Check size={20} /> : <ArrowUpDown size={20} />}
              </button>
            )}
            <button type="button" aria-label="Nuevo hábito" onClick={() => openHabitEditor({ mode: 'new' })} className={iconButton}>
              <Plus size={20} />
            </button>
            <button type="button" aria-label="Ajustes" onClick={() => navigate({ name: 'settings' })} className={iconButton}>
              <Settings size={20} />
            </button>
          </>
        }
      />

      {!loaded ? (
        <p className="py-16 text-center text-sm text-muted">Cargando…</p>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<ListChecks size={40} />}
          title="Todavía no tienes hábitos"
          hint="Crea el primero, o importa tu historial de Loop desde Ajustes."
          action={
            <button
              type="button"
              onClick={() => openHabitEditor({ mode: 'new' })}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg"
            >
              Crear hábito
            </button>
          }
        />
      ) : (
        <>
          {!ordering && (
            <div className="sticky top-0 z-10 flex justify-end border-b border-border bg-bg py-1.5" aria-hidden="true">
              {dates.map((date) => (
                <div key={date} style={{ width: cellWidth }} className="text-center text-[10px] uppercase leading-tight text-faint">
                  {formatWeekday(date)}
                  <div className="text-xs font-semibold text-muted">{Number(date.slice(8))}</div>
                </div>
              ))}
            </div>
          )}
          <ul>
            {rows.map(({ habit, days, values, score }, index) => {
              const color = displayColor(habit.color);
              return (
                <HabitRow
                  key={habit.id}
                  name={habit.name}
                  color={color}
                  score={score}
                  cellWidth={cellWidth}
                  onOpen={() => navigate({ name: 'habit', id: habit.id })}
                  reorder={
                    ordering
                      ? {
                          up: index > 0 ? () => moveHabit(habit.id, -1) : undefined,
                          down: index < rows.length - 1 ? () => moveHabit(habit.id, 1) : undefined,
                        }
                      : undefined
                  }
                  days={dates.map((date) => {
                    const { description, ...mark } = dayMark(habit, days[date], values.get(date));
                    return {
                      ...mark,
                      date,
                      color,
                      unit: habit.unit,
                      label: `${habit.name}, ${formatLong(date)}: ${description}`,
                      onTap: () => tapDay(habit.id, date),
                      onLongPress: () => openEntrySheet({ habitId: habit.id, date }),
                    };
                  })}
                />
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
