/* Convierte el export CSV de Loop Habit Tracker (puro). Recibe los archivos ya
   descomprimidos: ruta dentro del zip → texto.

   - `Habits.csv` describe los hábitos.
   - `NNN <nombre>/Checkmarks.csv` trae los registros de cada uno. Se emparejan
     por el número `Position`: el nombre de la carpeta pierde acentos y emojis.
   - `Scores.csv` se ignora (se recalcula). */

import { isDateKey } from '../../../shared/domain/dates';
import type { IdGenerator } from '../../../shared/domain/ports';
import { countRecords } from '../../entries/domain/book';
import { makeEntry, NO, NUMERIC_SKIP, SKIP, UNKNOWN, YES } from '../../entries/domain/entry';
import type { Entry, EntryBook } from '../../entries/domain/entry';
import { DEFAULT_COLOR } from '../../habits/domain/colors';
import { isFrequency, normalizeDraft } from '../../habits/domain/habit';
import type { Habit, HabitKind } from '../../habits/domain/habit';
import { parseCsvRecords } from './csv';

export type LoopData = { readonly habits: Habit[]; readonly entries: EntryBook; readonly records: number };

export type LoopParseResult = { readonly ok: true; readonly data: LoopData } | { readonly ok: false; readonly error: string };

const CHECKMARKS_PATH = /(?:^|\/)(\d+)(?: [^/]*)?\/Checkmarks\.csv$/;

const fail = (error: string): LoopParseResult => ({ ok: false, error });

/** `null` = no hay nada que guardar; `undefined` = no se entiende. */
const toValue = (kind: HabitKind, raw: string): number | null | undefined => {
  // `YES_AUTO` se vuelve a calcular a partir de la frecuencia.
  if (raw === 'UNKNOWN' || raw === 'YES_AUTO') return null;
  if (raw === 'NO') return NO;
  if (raw === 'SKIP') return kind === 'numeric' ? NUMERIC_SKIP : SKIP;
  if (kind === 'boolean') return raw === 'YES_MANUAL' ? YES : undefined;
  // Loop guarda las cantidades ×1000.
  return /^\d+$/.test(raw) ? Number(raw) / 1000 : undefined;
};

const readEntries = (kind: HabitKind, csv: string): Record<string, Entry> | null => {
  const days: Record<string, Entry> = {};
  for (const row of parseCsvRecords(csv)) {
    const date = row.Date;
    if (!isDateKey(date)) return null;
    const value = toValue(kind, row.Value ?? '');
    if (value === undefined) return null;
    const note = (row.Notes ?? '').trim();
    if (value !== null) days[date] = makeEntry(value, note);
    else if (note) days[date] = makeEntry(UNKNOWN, note);
  }
  return days;
};

export const parseLoopExport = (
  files: Readonly<Record<string, string>>,
  { now, idGenerator }: { now: number; idGenerator: IdGenerator },
): LoopParseResult => {
  const habitsPath = Object.keys(files).find((path) => /(^|\/)Habits\.csv$/.test(path));
  if (!habitsPath) return fail('El archivo no es un export de Loop (falta Habits.csv)');

  const checkmarks = new Map<number, string>();
  Object.entries(files).forEach(([path, content]) => {
    const match = CHECKMARKS_PATH.exec(path);
    if (match) checkmarks.set(Number(match[1]), content);
  });

  const rows = parseCsvRecords(files[habitsPath] as string);
  if (!rows.length) return fail('El export no trae hábitos');

  const habits: Habit[] = [];
  const entries: Record<string, Record<string, Entry>> = {};
  for (const [order, row] of rows.entries()) {
    const position = Number(row.Position);
    const name = (row.Name ?? '').trim();
    const frequency = { num: Number(row.FrequencyNumerator), den: Number(row.FrequencyDenominator) };
    if (!Number.isInteger(position) || !name || !isFrequency(frequency)) {
      return fail(`No se entiende la fila ${order + 1} de Habits.csv`);
    }
    const kind: HabitKind = row.Type === 'NUMERICAL' ? 'numeric' : 'boolean';
    const id = idGenerator('habit');
    habits.push({
      ...normalizeDraft({
        name,
        description: row.Description || row.Question || '',
        kind,
        frequency,
        unit: row.Unit ?? '',
        target: Number(row['Target Value']) || 0,
        targetType: row['Target Type'] === 'AT_MOST' ? 'atMost' : 'atLeast',
        color: row.Color || DEFAULT_COLOR,
      }),
      id,
      order,
      archived: row['Archived?'] === 'true',
      createdAt: now,
      updatedAt: now,
    });

    const csv = checkmarks.get(position);
    if (csv === undefined) return fail(`Faltan los registros de «${name}»`);
    const days = readEntries(kind, csv);
    if (!days) return fail(`No se entienden los registros de «${name}»`);
    if (Object.keys(days).length) entries[id] = days;
  }

  return { ok: true, data: { habits, entries, records: countRecords(entries) } };
};
