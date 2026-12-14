/* Hábitos de ejemplo del modo demo, con historia relativa a hoy. */

import { makeEntry, NO, SKIP, YES } from '../features/entries/domain/entry';
import type { Entry, EntryBook } from '../features/entries/domain/entry';
import type { Habit, HabitDraft } from '../features/habits/domain/habit';
import { addDays, toDateKey } from '../shared/domain/dates';

const DAYS_OF_HISTORY = 90;

type Sample = { draft: HabitDraft; value: (daysAgo: number) => number | null };

const base = { description: '', unit: '', target: 0, targetType: 'atLeast' } as const;

const SAMPLES: readonly Sample[] = [
  {
    draft: { ...base, name: 'Meditar', kind: 'boolean', frequency: { num: 1, den: 1 }, color: '#5E35B1' },
    value: (n) => (n === 0 ? null : n % 11 === 0 ? SKIP : n % 5 === 0 ? NO : YES),
  },
  {
    draft: { ...base, name: 'Ejercicio', kind: 'boolean', frequency: { num: 3, den: 7 }, color: '#00ACC1' },
    value: (n) => (n % 7 === 1 || n % 7 === 3 || n % 7 === 5 ? YES : null),
  },
  {
    draft: { ...base, name: 'Agua', kind: 'numeric', frequency: { num: 1, den: 1 }, unit: 'vasos', target: 8, color: '#1976D2' },
    value: (n) => (n === 0 ? 3 : [8, 9, 6, 8, 10, 7, 8][n % 7]!),
  },
  {
    draft: {
      ...base,
      name: 'Café',
      kind: 'numeric',
      frequency: { num: 1, den: 1 },
      unit: 'tazas',
      target: 2,
      targetType: 'atMost',
      color: '#E64A19',
    },
    value: (n) => (n === 0 ? null : [1, 2, 2, 3, 1, 0][n % 6]!),
  },
];

export const buildDemoData = (now: number): { habits: Habit[]; entries: EntryBook } => {
  const today = toDateKey(now);
  const habits = SAMPLES.map(
    ({ draft }, order): Habit => ({
      ...draft,
      id: `demo_${order + 1}`,
      order,
      archived: false,
      createdAt: now,
      updatedAt: now,
    }),
  );
  const entries = Object.fromEntries(
    SAMPLES.map(({ value }, i) => {
      const days: Record<string, Entry> = {};
      for (let n = 0; n < DAYS_OF_HISTORY; n++) {
        const v = value(n);
        if (v !== null) days[addDays(today, -n)] = makeEntry(v);
      }
      return [habits[i]!.id, days];
    }),
  );
  return { habits, entries };
};
