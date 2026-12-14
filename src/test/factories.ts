import type { Habit } from '../features/habits/domain/habit';

export const noon = (key: string): number => new Date(`${key}T12:00:00`).getTime();

export const habit = (overrides: Partial<Habit> = {}): Habit => ({
  id: 'h1',
  name: 'Leer',
  description: '',
  kind: 'boolean',
  frequency: { num: 1, den: 1 },
  unit: '',
  target: 0,
  targetType: 'atLeast',
  color: '#388E3C',
  order: 0,
  archived: false,
  createdAt: 0,
  updatedAt: 0,
  ...overrides,
});
