/* Las escrituras no se esperan para actualizar la pantalla: sin conexión, las
   promesas de Firestore no resuelven, pero el listener ya refleja el cambio. */

import type { StateCreator } from 'zustand';
import type { Deps } from '../../../app/dependencies';
import type { AppStore } from '../../../app/store';
import { archiveHabit } from '../application/archive-habit';
import { createHabit } from '../application/create-habit';
import { deleteHabit } from '../application/delete-habit';
import { reorderHabit } from '../application/reorder-habit';
import { updateHabit } from '../application/update-habit';
import { validateDraft } from '../domain/habit';
import type { HabitDraft } from '../domain/habit';

export type HabitsSlice = {
  /** Crea (sin `habitId`) o edita. `false` si el borrador no es válido. */
  saveHabit: (draft: HabitDraft, habitId?: string) => boolean;
  setArchived: (habitId: string, archived: boolean) => void;
  removeHabit: (habitId: string) => void;
  moveHabit: (habitId: string, delta: -1 | 1) => void;
};

export const createHabitsSlice =
  (deps: Deps): StateCreator<AppStore, [], [], HabitsSlice> =>
  (_set, get) => {
    const run = (task: Promise<unknown>) => void task.catch(get().report);
    const find = (id: string) => get().habits.find((h) => h.id === id);
    return {
      saveHabit: (draft, habitId) => {
        const problem = validateDraft(draft);
        if (problem) {
          get().pushToast({ message: problem, kind: 'error' });
          return false;
        }
        const current = habitId ? find(habitId) : undefined;
        run(current ? updateHabit(deps, current, draft) : createHabit(deps, draft, get().habits));
        return true;
      },
      setArchived: (habitId, archived) => {
        const habit = find(habitId);
        if (habit) run(archiveHabit(deps, habit, archived));
      },
      removeHabit: (habitId) => run(deleteHabit(deps, habitId, get().entries[habitId] ?? {})),
      moveHabit: (habitId, delta) => run(reorderHabit(deps, get().habits, habitId, delta)),
    };
  };
