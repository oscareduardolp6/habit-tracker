/* Composition root: el único lugar donde se elige una implementación concreta de
   cada puerto. Es un record de funciones: un test llama
   `createDeps({ habitRepository: enMemoria, clock: () => 0 })`. */

import { createLocalEntryRepository } from '../features/entries/infrastructure/local-entry-repository';
import { firestoreEntryRepository } from '../features/entries/infrastructure/firestore-entry-repository';
import type { EntryRepository } from '../features/entries/domain/ports';
import type { Habit } from '../features/habits/domain/habit';
import type { HabitRepository } from '../features/habits/domain/ports';
import { firestoreHabitRepository } from '../features/habits/infrastructure/firestore-habit-repository';
import type { SettingsRepository } from '../features/settings/domain/ports';
import { firestoreSettingsRepository } from '../features/settings/infrastructure/firestore-settings-repository';
import { createLocalSettingsRepository } from '../features/settings/infrastructure/local-settings-repository';
import { uid } from '../shared/domain/ids';
import type { AuthGateway, Clock, IdGenerator } from '../shared/domain/ports';
import { browserAuthGateway } from '../shared/infrastructure/auth';
import { downloadFile } from '../shared/infrastructure/download-file';
import { createLocalCollection } from '../shared/infrastructure/local-storage';
import { buildDemoData } from './demo-data';

export type Deps = {
  readonly habitRepository: HabitRepository;
  readonly entryRepository: EntryRepository;
  readonly settingsRepository: SettingsRepository;
  /** Sesión de Google. Vive en `Deps` para poder inyectarla en test. */
  readonly authGateway: AuthGateway;
  /** `Date.now` inyectado: vuelve deterministas los timestamps y el "hoy". */
  readonly clock: Clock;
  readonly idGenerator: IdGenerator;
  /** Entrega un archivo de texto al usuario (el respaldo). */
  readonly downloadFile: (filename: string, content: string) => void;
};

export const productionDeps: Deps = {
  habitRepository: firestoreHabitRepository,
  entryRepository: firestoreEntryRepository,
  settingsRepository: firestoreSettingsRepository,
  authGateway: browserAuthGateway,
  clock: () => Date.now(),
  idGenerator: uid,
  downloadFile,
};

/** Modo demo (sin sesión): los mismos casos de uso sobre `localStorage`, con
 *  datos de ejemplo la primera vez. Nada sale del navegador. */
export const createDemoDeps = (base: Deps = productionDeps): Deps => {
  let data: ReturnType<typeof buildDemoData> | null = null;
  const seed = () => (data ??= buildDemoData(base.clock()));
  return {
    ...base,
    habitRepository: createLocalCollection<Habit>('habits.demo.habits', () => seed().habits),
    entryRepository: createLocalEntryRepository('habits.demo.entries', () => seed().entries),
    settingsRepository: createLocalSettingsRepository('habits.demo.settings'),
  };
};

export const createDeps = (overrides: Partial<Deps> = {}): Deps => ({ ...productionDeps, ...overrides });
