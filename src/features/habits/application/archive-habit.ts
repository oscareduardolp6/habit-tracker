import type { Deps } from '../../../app/dependencies';
import type { Habit } from '../domain/habit';

export const archiveHabit = async (deps: Deps, habit: Habit, archived: boolean): Promise<void> =>
  deps.habitRepository.save({ ...habit, archived, updatedAt: deps.clock() });
