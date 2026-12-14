/* Monta la app real (sin AuthGate) sobre repositorios en memoria y reloj/ids
   fijos. Es el punto de entrada de los tests de integración. */

import { render } from '@testing-library/react';
import { AuthContext } from '../app/auth-context';
import { createDeps } from '../app/dependencies';
import type { Deps } from '../app/dependencies';
import { AppStoreProvider } from '../app/store-context';
import { AppShell } from '../app/ui/AppShell';
import type { EntryBook } from '../features/entries/domain/entry';
import type { Habit } from '../features/habits/domain/habit';
import type { Settings } from '../features/settings/domain/settings';
import { noon } from './factories';
import {
  createInMemoryEntryRepository,
  createInMemoryHabitRepository,
  createInMemorySettingsRepository,
} from './in-memory';

export const TEST_TODAY = '2026-12-13';

type Seed = {
  habits?: Habit[];
  entries?: EntryBook;
  settings?: Settings;
};

export const createTestDeps = (seed: Seed = {}) => {
  let n = 0;
  const downloads: { filename: string; content: string }[] = [];
  const habitRepository = createInMemoryHabitRepository(seed.habits);
  const entryRepository = createInMemoryEntryRepository(seed.entries);
  const settingsRepository = createInMemorySettingsRepository(seed.settings);
  const deps: Deps = createDeps({
    habitRepository,
    entryRepository,
    settingsRepository,
    clock: () => noon(TEST_TODAY),
    downloadFile: (filename, content) => void downloads.push({ filename, content }),
    idGenerator: (prefix = 'id') => `${prefix}_${++n}`,
    authGateway: {
      signInWithGoogle: async () => undefined,
      signOut: async () => undefined,
      onAuthStateChanged: () => () => undefined,
    },
  });
  return { deps, habitRepository, entryRepository, settingsRepository, downloads };
};

const auth = {
  user: { uid: 'u1', email: 'test@example.com', displayName: 'Test' },
  signIn: () => undefined,
  signOut: () => undefined,
  signInError: null,
};

export const renderApp = (seed?: Seed, hash = '#/hoy') => {
  window.location.hash = hash;
  const env = createTestDeps(seed);
  const view = render(
    <AuthContext.Provider value={auth}>
      <AppStoreProvider deps={env.deps}>
        <AppShell />
      </AppStoreProvider>
    </AuthContext.Provider>,
  );
  return { ...view, ...env };
};
