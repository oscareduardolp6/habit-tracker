/* Campos "de datos": lo que llega de Firestore en tiempo real. Los slices de
   `features/<f>/store/` aportan solo ACCIONES sobre estos campos. */

import type { StateCreator } from 'zustand';
import type { EntryBook } from '../../features/entries/domain/entry';
import type { Habit } from '../../features/habits/domain/habit';
import { sortHabits } from '../../features/habits/domain/habit';
import { DEFAULT_SETTINGS } from '../../features/settings/domain/settings';
import type { Settings } from '../../features/settings/domain/settings';
import type { Unsubscribe } from '../../shared/domain/ports';
import { subscribeToData } from '../application/subscribe-to-data';
import type { Deps } from '../dependencies';
import type { AppStore } from './index';

export type DataSlice = {
  /** En su orden de lista, incluidos los archivados. */
  habits: Habit[];
  entries: EntryBook;
  settings: Settings;
  loaded: { habits: boolean; entries: boolean };
  syncError: string | null;
  startSync: () => Unsubscribe;
};

export const createDataSlice =
  (deps: Deps): StateCreator<AppStore, [], [], DataSlice> =>
  (set, get) => ({
    habits: [],
    entries: {},
    settings: DEFAULT_SETTINGS,
    loaded: { habits: false, entries: false },
    syncError: null,
    startSync: () =>
      subscribeToData(deps, {
        onHabits: (habits) =>
          set((s) => ({ habits: sortHabits(habits), loaded: { ...s.loaded, habits: true }, syncError: null })),
        onEntries: (entries) => set((s) => ({ entries, loaded: { ...s.loaded, entries: true } })),
        onSettings: (settings) => {
          set({ settings });
          get().refreshToday();
        },
        onError: (cause) => {
          console.error(cause);
          set({ syncError: 'Sin conexión con el servidor' });
          get().pushToast({ message: 'Sin conexión con el servidor. Trabajando con los datos guardados.', kind: 'error' });
        },
      }),
  });
