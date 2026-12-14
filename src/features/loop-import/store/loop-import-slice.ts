import type { StateCreator } from 'zustand';
import type { Deps } from '../../../app/dependencies';
import type { AppStore } from '../../../app/store';
import { importLoop } from '../application/import-loop';
import type { ImportMode } from '../application/import-loop';
import { parseLoopExport } from '../domain/loop-csv';
import type { LoopData } from '../domain/loop-csv';
import { unzipCsv } from '../infrastructure/unzip';

export type LoopImportSlice = {
  /** Lee el zip; si no sirve, avisa y devuelve `null`. No escribe nada. */
  readLoopExport: (bytes: Uint8Array) => LoopData | null;
  importLoopData: (data: LoopData, mode: ImportMode) => Promise<void>;
};

export const createLoopImportSlice =
  (deps: Deps): StateCreator<AppStore, [], [], LoopImportSlice> =>
  (_set, get) => ({
    readLoopExport: (bytes) => {
      const fail = (message: string) => {
        get().pushToast({ message, kind: 'error' });
        return null;
      };
      try {
        const result = parseLoopExport(unzipCsv(bytes), { now: deps.clock(), idGenerator: deps.idGenerator });
        return result.ok ? result.data : fail(result.error);
      } catch {
        return fail('No se pudo abrir el archivo: debe ser el .zip que exporta Loop');
      }
    },
    importLoopData: async (data, mode) => {
      try {
        await importLoop(deps, data, mode, { habits: get().habits, entries: get().entries });
        get().pushToast({ message: `Importados ${data.habits.length} hábitos`, kind: 'info' });
      } catch (error) {
        get().report(error);
      }
    },
  });
