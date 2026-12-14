import type { DateKey } from '../../../shared/domain/dates';
import type { Unsubscribe } from '../../../shared/domain/ports';
import type { YearKey } from './book';
import type { Entry, EntryBook } from './entry';

export type EntryRepository = {
  subscribe: (onData: (book: EntryBook) => void, onError?: (cause: unknown) => void) => Unsubscribe;
  /** Reemplaza el registro completo de ese día. */
  set: (habitId: string, date: DateKey, entry: Entry) => Promise<void>;
  clear: (habitId: string, date: DateKey) => Promise<void>;
  /** Reemplaza cada (hábito, año) presente en `book`. */
  saveBook: (book: EntryBook) => Promise<void>;
  removeYears: (keys: readonly YearKey[]) => Promise<void>;
};
