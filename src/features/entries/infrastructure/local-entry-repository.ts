/* Registros del modo demo, en `localStorage`. */

import { createLocalValue } from '../../../shared/infrastructure/local-storage';
import { clearInBook, mergeYears, removeYears, setInBook } from '../domain/book';
import type { EntryBook } from '../domain/entry';
import type { EntryRepository } from '../domain/ports';

const isBook = (raw: unknown): raw is EntryBook => typeof raw === 'object' && raw !== null && !Array.isArray(raw);

export const createLocalEntryRepository = (key: string, seed: () => EntryBook = () => ({})): EntryRepository => {
  const store = createLocalValue<EntryBook>(key, seed, isBook);
  return {
    subscribe: (onData) => store.subscribe(onData),
    set: async (habitId, date, entry) => store.set(setInBook(store.get(), habitId, date, entry)),
    clear: async (habitId, date) => store.set(clearInBook(store.get(), habitId, date)),
    saveBook: async (book) => store.set(mergeYears(store.get(), book)),
    removeYears: async (keys) => store.set(removeYears(store.get(), keys)),
  };
};
