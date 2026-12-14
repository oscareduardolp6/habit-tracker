/* El store, compuesto por slices. `createStore` vanilla: se construye por montaje
   y se entrega por contexto, así cada test arranca limpio. */

import { createStore } from 'zustand/vanilla';
import { createEntriesSlice } from '../../features/entries/store/entries-slice';
import type { EntriesSlice } from '../../features/entries/store/entries-slice';
import { createHabitsSlice } from '../../features/habits/store/habits-slice';
import type { HabitsSlice } from '../../features/habits/store/habits-slice';
import { createLoopImportSlice } from '../../features/loop-import/store/loop-import-slice';
import type { LoopImportSlice } from '../../features/loop-import/store/loop-import-slice';
import { createSettingsSlice } from '../../features/settings/store/settings-slice';
import type { SettingsSlice } from '../../features/settings/store/settings-slice';
import type { Deps } from '../dependencies';
import { createDataSlice } from './data-slice';
import type { DataSlice } from './data-slice';
import { createUiSlice } from './ui-slice';
import type { UiSlice } from './ui-slice';

export type AppStore = DataSlice & UiSlice & HabitsSlice & EntriesSlice & SettingsSlice & LoopImportSlice;

export type AppStoreApi = ReturnType<typeof createAppStore>;

export const createAppStore = (deps: Deps) =>
  createStore<AppStore>()((...args) => ({
    ...createDataSlice(deps)(...args),
    ...createUiSlice(deps)(...args),
    ...createHabitsSlice(deps)(...args),
    ...createEntriesSlice(deps)(...args),
    ...createSettingsSlice(deps)(...args),
    ...createLoopImportSlice(deps)(...args),
  }));
