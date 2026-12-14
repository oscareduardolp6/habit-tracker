/* El registro de un día y el "libro" con todos los registros (puro). */

import { isDateKey } from '../../../shared/domain/dates';
import type { DateKey } from '../../../shared/domain/dates';
import type { HabitKind } from '../../habits/domain/habit';

/** `value` en sí/no es uno de `NO`, `YES`, `SKIP` (como Loop); en cantidad es la
 *  cantidad real (no ×1000) o `NUMERIC_SKIP`. `UNKNOWN` solo se guarda cuando hay
 *  una nota sin dato. Un día sin registro es desconocido. */
export type Entry = { readonly value: number; readonly note?: string };

export const UNKNOWN = -1;
/** Omitido en un hábito de cantidad: negativo para no chocar con "3 unidades". */
export const NUMERIC_SKIP = -2;
export const NO = 0;
/** Cumplido automáticamente por la frecuencia; se calcula y nunca se guarda. */
export const YES_AUTO = 1;
export const YES = 2;
export const SKIP = 3;

/** Los registros de un hábito. */
export type Days = Readonly<Record<DateKey, Entry>>;
/** Los de todos, por id de hábito. */
export type EntryBook = Readonly<Record<string, Days>>;

export type EntryState = 'yes' | 'no' | 'skip' | 'amount' | 'empty';

export const entryState = (kind: HabitKind, entry: Entry | undefined): EntryState => {
  if (!entry || entry.value === UNKNOWN) return 'empty';
  if (kind === 'numeric') return entry.value === NUMERIC_SKIP ? 'skip' : 'amount';
  if (entry.value === YES) return 'yes';
  if (entry.value === SKIP) return 'skip';
  return entry.value === NO ? 'no' : 'empty';
};

export const makeEntry = (value: number, note = ''): Entry =>
  note.trim() ? { value, note: note.trim() } : { value };

/** `true` si no hay nada que guardar. */
export const isBlank = (entry: Entry): boolean => entry.value === UNKNOWN && !entry.note;

/** El toque en un sí/no cicla sí → no → omitir → vacío; la nota se conserva. */
export const nextBooleanEntry = (current: Entry | undefined): Entry => {
  const next = { empty: YES, yes: NO, no: SKIP, skip: UNKNOWN, amount: UNKNOWN }[entryState('boolean', current)];
  return makeEntry(next, current?.note);
};

export const isValidEntry = (kind: HabitKind, entry: Entry): boolean => {
  if (entry.note !== undefined && typeof entry.note !== 'string') return false;
  if (entry.value === UNKNOWN) return true;
  if (kind === 'boolean') return entry.value === NO || entry.value === YES || entry.value === SKIP;
  return entry.value === NUMERIC_SKIP || (Number.isFinite(entry.value) && entry.value >= 0);
};

/** Lectura estricta de un registro (respaldo). */
export const parseEntry = (kind: HabitKind, date: string, raw: unknown): Entry | null => {
  if (!isDateKey(date) || typeof raw !== 'object' || raw === null) return null;
  const { value, note } = raw as Record<string, unknown>;
  if (typeof value !== 'number' || (note !== undefined && typeof note !== 'string')) return null;
  const entry = makeEntry(value, note ?? '');
  return isValidEntry(kind, entry) ? entry : null;
};

export type Counts = { readonly yes: number; readonly no: number; readonly skip: number; readonly amount: number };

export const countEntries = (kind: HabitKind, days: Days): Counts => {
  const counts = { yes: 0, no: 0, skip: 0, amount: 0 };
  Object.values(days).forEach((entry) => {
    const state = entryState(kind, entry);
    if (state !== 'empty') counts[state] += 1;
  });
  return counts;
};
