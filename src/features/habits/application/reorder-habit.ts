import type { Deps } from '../../../app/dependencies';
import { sortHabits } from '../domain/habit';
import type { Habit } from '../domain/habit';

/** Sube (`-1`) o baja (`1`) un hábito entre los activos. Solo se guardan los que
 *  cambian de lugar. */
export const reorderHabit = async (deps: Deps, habits: readonly Habit[], id: string, delta: -1 | 1): Promise<void> => {
  const active = sortHabits(habits).filter((h) => !h.archived);
  const from = active.findIndex((h) => h.id === id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= active.length) return;
  const [moved] = active.splice(from, 1);
  active.splice(to, 0, moved as Habit);
  const now = deps.clock();
  await deps.habitRepository.saveMany(
    active.flatMap((h, order) => (h.order === order ? [] : [{ ...h, order, updatedAt: now }])),
  );
};
