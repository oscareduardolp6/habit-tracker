import type { Deps } from '../../../app/dependencies';
import { yearKeys } from '../../entries/domain/book';
import type { Days } from '../../entries/domain/entry';

/** Borra el hábito y todos sus registros. Las dos escrituras se lanzan juntas
 *  para que queden encoladas aun sin conexión. */
export const deleteHabit = async (deps: Deps, habitId: string, days: Days): Promise<void> => {
  await Promise.all([
    deps.entryRepository.removeYears(yearKeys({ [habitId]: days })),
    deps.habitRepository.remove(habitId),
  ]);
};
