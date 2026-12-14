/* Dobles en memoria de los repositorios, con la misma semántica de tiempo real
   que Firestore (los suscriptores reciben todo tras cada cambio, síncrono). */

import { clearInBook, mergeYears, removeYears, setInBook } from '../features/entries/domain/book';
import type { EntryBook } from '../features/entries/domain/entry';
import type { EntryRepository } from '../features/entries/domain/ports';
import type { Habit } from '../features/habits/domain/habit';
import type { HabitRepository } from '../features/habits/domain/ports';
import type { SettingsRepository } from '../features/settings/domain/ports';
import { DEFAULT_SETTINGS } from '../features/settings/domain/settings';
import type { Settings } from '../features/settings/domain/settings';

const createValue = <T>(initial: T) => {
  let value = initial;
  const listeners = new Set<(value: T) => void>();
  return {
    get: () => value,
    set: (next: T) => {
      value = next;
      listeners.forEach((l) => l(value));
    },
    subscribe: (onData: (value: T) => void) => {
      listeners.add(onData);
      onData(value);
      return () => void listeners.delete(onData);
    },
  };
};

export type InMemoryHabitRepository = HabitRepository & { snapshot: () => Habit[] };
export const createInMemoryHabitRepository = (initial: readonly Habit[] = []): InMemoryHabitRepository => {
  const store = createValue<Habit[]>([...initial]);
  const upsert = (habits: readonly Habit[]) => {
    const byId = new Map(store.get().map((h) => [h.id, h]));
    habits.forEach((h) => byId.set(h.id, h));
    store.set([...byId.values()]);
  };
  return {
    snapshot: store.get,
    subscribe: (onData) => store.subscribe(onData),
    save: async (habit) => upsert([habit]),
    saveMany: async (habits) => upsert(habits),
    remove: async (id) => store.set(store.get().filter((h) => h.id !== id)),
  };
};

export type InMemoryEntryRepository = EntryRepository & { snapshot: () => EntryBook };
export const createInMemoryEntryRepository = (initial: EntryBook = {}): InMemoryEntryRepository => {
  const store = createValue<EntryBook>(initial);
  return {
    snapshot: store.get,
    subscribe: (onData) => store.subscribe(onData),
    set: async (habitId, date, entry) => store.set(setInBook(store.get(), habitId, date, entry)),
    clear: async (habitId, date) => store.set(clearInBook(store.get(), habitId, date)),
    saveBook: async (book) => store.set(mergeYears(store.get(), book)),
    removeYears: async (keys) => store.set(removeYears(store.get(), keys)),
  };
};

export type InMemorySettingsRepository = SettingsRepository & { current: () => Settings };
export const createInMemorySettingsRepository = (initial: Settings = DEFAULT_SETTINGS): InMemorySettingsRepository => {
  const store = createValue(initial);
  return {
    current: store.get,
    subscribe: (onData) => store.subscribe(onData),
    save: async (settings) => store.set(settings),
  };
};
