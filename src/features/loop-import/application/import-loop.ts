import type { Deps } from '../../../app/dependencies';
import { nextOrder } from '../../habits/domain/habit';
import { importBackup } from '../../settings/application/import-backup';
import type { DataSet } from '../../settings/application/import-backup';
import type { LoopData } from '../domain/loop-csv';

export type ImportMode = 'replace' | 'append';

/** Reemplaza todo, o agrega los hábitos de Loop al final de la lista. */
export const importLoop = async (deps: Deps, data: LoopData, mode: ImportMode, current: DataSet): Promise<void> => {
  if (mode === 'replace') return importBackup(deps, data, current);
  const offset = nextOrder(current.habits);
  await Promise.all([
    deps.habitRepository.saveMany(data.habits.map((h) => ({ ...h, order: h.order + offset }))),
    deps.entryRepository.saveBook(data.entries),
  ]);
};
