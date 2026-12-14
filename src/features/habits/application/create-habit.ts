import type { Deps } from '../../../app/dependencies';
import { validationError } from '../../../shared/domain/errors';
import { nextOrder, normalizeDraft, validateDraft } from '../domain/habit';
import type { Habit, HabitDraft } from '../domain/habit';

export const createHabit = async (deps: Deps, draft: HabitDraft, existing: readonly Habit[]): Promise<Habit> => {
  const problem = validateDraft(draft);
  if (problem) throw validationError(problem);
  const now = deps.clock();
  const habit: Habit = {
    ...normalizeDraft(draft),
    id: deps.idGenerator('habit'),
    order: nextOrder(existing),
    archived: false,
    createdAt: now,
    updatedAt: now,
  };
  await deps.habitRepository.save(habit);
  return habit;
};
