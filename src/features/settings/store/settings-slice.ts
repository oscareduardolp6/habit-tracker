import type { StateCreator } from 'zustand';
import type { Deps } from '../../../app/dependencies';
import type { AppStore } from '../../../app/store';
import { exportBackup } from '../application/export-backup';
import { importBackup } from '../application/import-backup';
import { updateSettings } from '../application/update-settings';
import { parseBackup } from '../domain/backup';
import type { Backup } from '../domain/backup';
import type { Settings } from '../domain/settings';

export type SettingsSlice = {
  changeSettings: (patch: Partial<Settings>) => void;
  downloadBackup: () => Promise<void>;
  /** Lee el texto de un archivo; si no sirve, avisa y devuelve `null`. */
  readBackup: (text: string) => Backup | null;
  restoreBackup: (backup: Backup) => Promise<void>;
};

export const createSettingsSlice =
  (deps: Deps): StateCreator<AppStore, [], [], SettingsSlice> =>
  (_set, get) => ({
    changeSettings: (patch) => void updateSettings(deps, { ...get().settings, ...patch }).catch(get().report),
    downloadBackup: async () => {
      try {
        await exportBackup(deps, get().habits, get().entries);
      } catch (error) {
        get().report(error);
      }
    },
    readBackup: (text) => {
      const result = parseBackup(text);
      if (result.ok) return result.backup;
      get().pushToast({ message: result.error, kind: 'error' });
      return null;
    },
    restoreBackup: async (backup) => {
      try {
        await importBackup(deps, backup, { habits: get().habits, entries: get().entries });
        get().pushToast({ message: 'Respaldo restaurado', kind: 'info' });
      } catch (error) {
        get().report(error);
      }
    },
  });
