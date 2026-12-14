import type { Unsubscribe } from '../../../shared/domain/ports';
import type { Habit } from './habit';

export type HabitRepository = {
  subscribe: (onData: (habits: Habit[]) => void, onError?: (cause: unknown) => void) => Unsubscribe;
  save: (habit: Habit) => Promise<void>;
  saveMany: (habits: readonly Habit[]) => Promise<void>;
  remove: (id: string) => Promise<void>;
};
