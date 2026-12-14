/* Respaldo de datos en archivo: formato, armado y lectura estricta (puro, sin IO).

   El archivo es un JSON versionado con los hábitos y sus registros; las
   preferencias de Ajustes no entran. Al leer NO se es tolerante como con
   Firestore: un archivo dañado se rechaza completo antes de tocar un dato. */

import { toDateKey } from '../../../shared/domain/dates';
import { parseEntry } from '../../entries/domain/entry';
import type { Entry, EntryBook } from '../../entries/domain/entry';
import { parseHabit } from '../../habits/domain/habit';
import type { Habit } from '../../habits/domain/habit';

export const BACKUP_APP = 'habit-tracker';
export const BACKUP_VERSION = 1;

export type Backup = {
  readonly app: typeof BACKUP_APP;
  readonly version: typeof BACKUP_VERSION;
  /** Instante (epoch ms) en que se exportó. */
  readonly exportedAt: number;
  readonly habits: readonly Habit[];
  readonly entries: EntryBook;
};

export type BackupParseResult = { readonly ok: true; readonly backup: Backup } | { readonly ok: false; readonly error: string };

export const buildBackup = (habits: readonly Habit[], book: EntryBook, now: number): Backup => ({
  app: BACKUP_APP,
  version: BACKUP_VERSION,
  exportedAt: now,
  habits,
  // Solo registros de hábitos que existen.
  entries: Object.fromEntries(
    habits.flatMap((h) => {
      const days = book[h.id];
      return days && Object.keys(days).length ? [[h.id, days] as const] : [];
    }),
  ),
});

export const serializeBackup = (backup: Backup): string => JSON.stringify(backup, null, 2);

/** `habitos-respaldo-2026-12-14.json` */
export const backupFileName = (now: number): string => `habitos-respaldo-${toDateKey(now)}.json`;

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

const invalid: BackupParseResult = { ok: false, error: 'El archivo no es un respaldo válido' };

const parseEntries = (raw: unknown, habits: ReadonlyMap<string, Habit>): EntryBook | null => {
  if (!isObject(raw)) return null;
  const book: Record<string, Record<string, Entry>> = {};
  for (const [habitId, days] of Object.entries(raw)) {
    const habit = habits.get(habitId);
    if (!habit || !isObject(days)) return null;
    const out: Record<string, Entry> = {};
    for (const [date, value] of Object.entries(days)) {
      const entry = parseEntry(habit.kind, date, value);
      if (!entry) return null;
      out[date] = entry;
    }
    book[habitId] = out;
  }
  return book;
};

/** Todo o nada: ante la primera irregularidad se rechaza el archivo. */
export const parseBackup = (text: string): BackupParseResult => {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return invalid;
  }
  if (!isObject(raw) || raw.app !== BACKUP_APP || typeof raw.exportedAt !== 'number') return invalid;
  if (raw.version !== BACKUP_VERSION) {
    return { ok: false, error: 'El respaldo es de una versión que esta app no entiende' };
  }
  if (!Array.isArray(raw.habits)) return invalid;

  const habits: Habit[] = [];
  for (const item of raw.habits) {
    const habit = parseHabit(item);
    if (!habit) return invalid;
    habits.push(habit);
  }
  const byId = new Map(habits.map((h) => [h.id, h]));
  if (byId.size !== habits.length) return invalid;
  const entries = parseEntries(raw.entries, byId);
  if (!entries) return invalid;

  return { ok: true, backup: { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: raw.exportedAt, habits, entries } };
};
