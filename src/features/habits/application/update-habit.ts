import type { Deps } from '../../../app/dependencies';
import { validationError } from '../../../shared/domain/errors';
import { normalizeDraft, validateDraft } from '../domain/habit';
import type { Habit, HabitDraft } from '../domain/habit';

/** El tipo no cambia después de crear: los registros ya guardados no tendrían
 *  el mismo significado. */
export const updateHabit = async (deps: Deps, habit: Habit, draft: HabitDraft): Promise<void> => {
  const next = { ...draft, kind: habit.kind };
  const problem = validateDraft(next);
  if (problem) throw validationError(problem);
  await deps.habitRepository.save({ ...habit, ...normalizeDraft(next), updatedAt: deps.clock() });
};
