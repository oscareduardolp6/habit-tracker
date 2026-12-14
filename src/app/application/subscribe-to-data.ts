/* Caso de uso: abrir la sincronización en tiempo real; devuelve cómo cerrarla. */

import type { EntryBook } from '../../features/entries/domain/entry';
import type { Habit } from '../../features/habits/domain/habit';
import type { Settings } from '../../features/settings/domain/settings';
import type { Unsubscribe } from '../../shared/domain/ports';
import type { Deps } from '../dependencies';

export type DataHandlers = {
  readonly onHabits: (habits: Habit[]) => void;
  readonly onEntries: (entries: EntryBook) => void;
  readonly onSettings: (settings: Settings) => void;
  readonly onError: (cause: unknown) => void;
};

export const subscribeToData = (deps: Deps, handlers: DataHandlers): Unsubscribe => {
  const unsubscribers = [
    deps.habitRepository.subscribe(handlers.onHabits, handlers.onError),
    deps.entryRepository.subscribe(handlers.onEntries, handlers.onError),
    deps.settingsRepository.subscribe(handlers.onSettings, handlers.onError),
  ];
  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
};
