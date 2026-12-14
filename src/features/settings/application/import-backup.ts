/* Caso de uso: REEMPLAZAR todo por un conjunto de hábitos y registros (un
   respaldo, o un export de Loop).

   Primero se escribe y solo después se borra: si algo falla a la mitad quedan
   sobrando datos viejos, nunca faltan los nuevos. */

import type { Deps } from '../../../app/dependencies';
import { yearKeys } from '../../entries/domain/book';
import type { EntryBook } from '../../entries/domain/entry';
import type { Habit } from '../../habits/domain/habit';

export type DataSet = { readonly habits: readonly Habit[]; readonly entries: EntryBook };

export const importBackup = async (deps: Deps, incoming: DataSet, current: DataSet): Promise<void> => {
  await Promise.all([
    deps.habitRepository.saveMany(incoming.habits),
    deps.entryRepository.saveBook(incoming.entries),
  ]);

  const kept = new Set(incoming.habits.map((h) => h.id));
  const keptYears = new Set(yearKeys(incoming.entries).map((k) => `${k.habitId}_${k.year}`));
  await Promise.all([
    deps.entryRepository.removeYears(
      yearKeys(current.entries).filter((k) => !keptYears.has(`${k.habitId}_${k.year}`)),
    ),
    ...current.habits.filter((h) => !kept.has(h.id)).map((h) => deps.habitRepository.remove(h.id)),
  ]);
};
