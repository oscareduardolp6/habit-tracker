/* Operaciones puras sobre el libro de registros. En Firestore cada hábito tiene
   un documento por año, así que escribir o borrar en bloque va por año. */

import type { DateKey } from '../../../shared/domain/dates';
import type { Days, Entry, EntryBook } from './entry';

export type YearKey = { readonly habitId: string; readonly year: string };

export const yearOf = (date: DateKey): string => date.slice(0, 4);

export const splitByYear = (days: Days): Record<string, Days> => {
  const years: Record<string, Record<DateKey, Entry>> = {};
  Object.entries(days).forEach(([date, entry]) => {
    (years[yearOf(date)] ??= {})[date] = entry;
  });
  return years;
};

export const yearKeys = (book: EntryBook): YearKey[] =>
  Object.entries(book).flatMap(([habitId, days]) =>
    Object.keys(splitByYear(days)).map((year) => ({ habitId, year })),
  );

export const setInBook = (book: EntryBook, habitId: string, date: DateKey, entry: Entry): EntryBook => ({
  ...book,
  [habitId]: { ...book[habitId], [date]: entry },
});

export const clearInBook = (book: EntryBook, habitId: string, date: DateKey): EntryBook => {
  const { [date]: _removed, ...days } = book[habitId] ?? {};
  return { ...book, [habitId]: days };
};

/** Quita los años indicados (y los hábitos que se queden sin nada). */
export const removeYears = (book: EntryBook, keys: readonly YearKey[]): EntryBook => {
  const gone = new Set(keys.map((k) => `${k.habitId}_${k.year}`));
  const out: Record<string, Days> = {};
  Object.entries(book).forEach(([habitId, days]) => {
    const kept = Object.entries(days).filter(([date]) => !gone.has(`${habitId}_${yearOf(date)}`));
    if (kept.length) out[habitId] = Object.fromEntries(kept);
  });
  return out;
};

/** Reemplaza cada (hábito, año) presente en `incoming` y deja el resto. */
export const mergeYears = (book: EntryBook, incoming: EntryBook): EntryBook => {
  const out: Record<string, Days> = { ...removeYears(book, yearKeys(incoming)) };
  Object.entries(incoming).forEach(([habitId, days]) => {
    out[habitId] = { ...out[habitId], ...days };
  });
  return out;
};

export const countRecords = (book: EntryBook): number =>
  Object.values(book).reduce((n, days) => n + Object.keys(days).length, 0);
