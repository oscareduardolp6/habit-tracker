/* Portado de `StreakList.kt` de uhabits-core. Diferencia deliberada: un día
   omitido tampoco rompe la racha en los hábitos de cantidad. */

import { addDays, diffDays } from '../../../shared/domain/dates';
import type { DateKey } from '../../../shared/domain/dates';
import type { Habit } from '../../habits/domain/habit';
import { NO, NUMERIC_SKIP, UNKNOWN } from './entry';

export type Streak = { readonly start: DateKey; readonly end: DateKey; readonly length: number };

const succeeded = (habit: Habit, value: number): boolean => {
  if (habit.kind === 'boolean') return value > 0;
  if (value === NUMERIC_SKIP) return true;
  if (value === UNKNOWN) return false;
  return habit.targetType === 'atLeast' ? value >= habit.target : value <= habit.target;
};

const streak = (start: DateKey, end: DateKey): Streak => ({ start, end, length: diffDays(start, end) + 1 });

/** Las rachas hasta `today`, de la más vieja a la más nueva. */
export const computeStreaks = (habit: Habit, values: ReadonlyMap<DateKey, number>, today: DateKey): Streak[] => {
  const days = [...values.entries()]
    .filter(([date, value]) => date <= today && succeeded(habit, value))
    .map(([date]) => date)
    .sort();

  const out: Streak[] = [];
  let start = days[0];
  days.forEach((day, i) => {
    const next = days[i + 1];
    if (start === undefined || next === addDays(day, 1)) return;
    out.push(streak(start, day));
    start = next;
  });
  return out;
};

/** La racha viva: la que llega a hoy, o a ayer si hoy todavía no se ha fallado. */
export const currentStreak = (
  habit: Habit,
  streaks: readonly Streak[],
  values: ReadonlyMap<DateKey, number>,
  today: DateKey,
): number => {
  const last = streaks[streaks.length - 1];
  if (!last) return 0;
  if (last.end === today) return last.length;
  if (last.end !== addDays(today, -1)) return 0;
  const value = values.get(today) ?? UNKNOWN;
  const failed =
    habit.kind === 'boolean' ? value === NO : habit.targetType === 'atMost' && value > habit.target;
  return failed ? 0 : last.length;
};

/** Las `limit` más largas, de la más reciente a la más vieja. */
export const bestStreaks = (streaks: readonly Streak[], limit = 5): Streak[] =>
  [...streaks]
    .sort((a, b) => b.length - a.length || b.end.localeCompare(a.end))
    .slice(0, limit)
    .sort((a, b) => b.end.localeCompare(a.end));
