import type { DateKey } from '../../../shared/domain/dates';
import type { Habit } from '../../habits/domain/habit';
import { computeValues } from './computed';
import type { Days } from './entry';
import { computeScores } from './scores';
import { bestStreaks, computeStreaks, currentStreak } from './streaks';

/** Todo lo derivado de un hábito a día de hoy. */
export const habitStats = (habit: Habit, days: Days, today: DateKey) => {
  const values = computeValues(habit, days);
  const scores = computeScores(habit, values, today);
  const streaks = computeStreaks(habit, values, today);
  return {
    values,
    scores,
    score: scores[scores.length - 1]?.score ?? 0,
    current: currentStreak(habit, streaks, values, today),
    best: bestStreaks(streaks),
    longest: streaks.reduce((max, s) => Math.max(max, s.length), 0),
  };
};
