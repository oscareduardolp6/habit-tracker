import type { Deps } from '../../../app/dependencies';
import type { EntryBook } from '../../entries/domain/entry';
import type { Habit } from '../../habits/domain/habit';
import { backupFileName, buildBackup, serializeBackup } from '../domain/backup';

export const exportBackup = async (deps: Deps, habits: readonly Habit[], book: EntryBook): Promise<void> => {
  const now = deps.clock();
  deps.downloadFile(backupFileName(now), serializeBackup(buildBackup(habits, book, now)));
};
