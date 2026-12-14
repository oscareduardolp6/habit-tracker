/* Portado de `ScoreList.kt`/`Score.kt` de uhabits-core: la puntuación es un
   promedio móvil exponencial del cumplimiento. */

import { eachDay } from '../../../shared/domain/dates';
import type { DateKey } from '../../../shared/domain/dates';
import type { Habit } from '../../habits/domain/habit';
import { firstDay } from './computed';
import { NUMERIC_SKIP, SKIP, UNKNOWN, YES } from './entry';

export type ScorePoint = { readonly date: DateKey; readonly score: number };

export const nextScore = (frequency: number, previous: number, value: number): number => {
  const multiplier = Math.pow(0.5, Math.sqrt(frequency) / 13);
  return previous * multiplier + value * (1 - multiplier);
};

const clamp = (n: number): number => Math.min(1, Math.max(0, n));

const completion = (habit: Habit, total: number): number => {
  if (habit.targetType === 'atLeast') return habit.target > 0 ? Math.min(1, total / habit.target) : 1;
  if (habit.target > 0) return clamp(1 - (total - habit.target) / habit.target);
  return total > 0 ? 0 : 1;
};

/** La puntuación (0–1) de cada día, desde el primer dato hasta `today`.
 *  `values` son los de `computeValues`. */
export const computeScores = (habit: Habit, values: ReadonlyMap<DateKey, number>, today: DateKey): ScorePoint[] => {
  const numeric = habit.kind === 'numeric';
  const frequency = habit.frequency.num / habit.frequency.den;
  let { num, den } = habit.frequency;
  // En sí/no no diarios Loop duplica la ventana, para suavizar semanas con los
  // días repartidos de forma distinta.
  if (!numeric && frequency < 1) {
    num *= 2;
    den *= 2;
  }

  const dates = eachDay(firstDay(values, today), today);
  const series = dates.map((date) => values.get(date) ?? UNKNOWN);
  const weight = (value: number): number => (numeric ? Math.max(0, value) : value === YES ? 1 : 0);
  const skip = numeric ? NUMERIC_SKIP : SKIP;

  let rolling = 0;
  let score = numeric && habit.targetType === 'atMost' ? 1 : 0;
  return dates.map((date, i) => {
    const value = series[i] as number;
    rolling += weight(value);
    if (i >= den) rolling -= weight(series[i - den] as number);
    if (value !== skip) {
      score = nextScore(frequency, score, numeric ? completion(habit, rolling) : Math.min(1, rolling / num));
    }
    return { date, score };
  });
};
