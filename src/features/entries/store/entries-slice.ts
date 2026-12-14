import type { StateCreator } from 'zustand';
import type { Deps } from '../../../app/dependencies';
import type { AppStore } from '../../../app/store';
import type { DateKey } from '../../../shared/domain/dates';
import { clearEntry } from '../application/clear-entry';
import { setEntry } from '../application/set-entry';
import { nextBooleanEntry } from '../domain/entry';
import type { Entry } from '../domain/entry';

export type EntriesSlice = {
  /** El toque rápido: en sí/no cicla; en cantidad abre la hoja. */
  tapDay: (habitId: string, date: DateKey) => void;
  saveEntry: (habitId: string, date: DateKey, entry: Entry) => void;
  deleteEntry: (habitId: string, date: DateKey) => void;
};

export const createEntriesSlice =
  (deps: Deps): StateCreator<AppStore, [], [], EntriesSlice> =>
  (_set, get) => {
    const run = (task: Promise<unknown>) => void task.catch(get().report);
    const saveEntry: EntriesSlice['saveEntry'] = (habitId, date, entry) => {
      const habit = get().habits.find((h) => h.id === habitId);
      if (habit) run(setEntry(deps, habit, date, entry));
    };
    return {
      saveEntry,
      tapDay: (habitId, date) => {
        const habit = get().habits.find((h) => h.id === habitId);
        if (!habit) return;
        if (habit.kind === 'numeric') get().openEntrySheet({ habitId, date });
        else saveEntry(habitId, date, nextBooleanEntry(get().entries[habitId]?.[date]));
      },
      deleteEntry: (habitId, date) => run(clearEntry(deps, habitId, date)),
    };
  };
