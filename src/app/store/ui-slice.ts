/* Estado efímero de la interfaz: hojas abiertas, toasts y "hoy". */

import type { StateCreator } from 'zustand';
import { DEFAULT_SETTINGS } from '../../features/settings/domain/settings';
import { toDayKey } from '../../shared/domain/dates';
import type { DateKey } from '../../shared/domain/dates';
import { messageFor } from '../../shared/domain/errors';
import type { Deps } from '../dependencies';
import type { AppStore } from './index';

export type Toast = {
  readonly id: string;
  readonly message: string;
  readonly kind: 'info' | 'error';
  readonly action?: { readonly label: string; readonly run: () => void };
};

export type HabitEditorState = { readonly mode: 'new' } | { readonly mode: 'edit'; readonly habitId: string };

/** El día cuyo registro se está editando en la hoja. */
export type EntrySheetState = { readonly habitId: string; readonly date: DateKey };

export type UiSlice = {
  /** El día de hoy según `settings.dayStartHour`. Se refresca solo. */
  today: DateKey;
  toasts: Toast[];
  habitEditor: HabitEditorState | null;
  entrySheet: EntrySheetState | null;
  dayNow: () => DateKey;
  refreshToday: () => void;
  pushToast: (toast: Omit<Toast, 'id'>) => void;
  /** Muestra el error de un caso de uso. */
  report: (error: unknown) => void;
  dismissToast: (id: string) => void;
  openHabitEditor: (state: HabitEditorState) => void;
  closeHabitEditor: () => void;
  openEntrySheet: (state: EntrySheetState) => void;
  closeEntrySheet: () => void;
};

const MAX_TOASTS = 3;

export const createUiSlice =
  (deps: Deps): StateCreator<AppStore, [], [], UiSlice> =>
  (set, get) => ({
    today: toDayKey(deps.clock(), DEFAULT_SETTINGS.dayStartHour),
    toasts: [],
    habitEditor: null,
    entrySheet: null,
    dayNow: () => toDayKey(deps.clock(), get().settings.dayStartHour),
    refreshToday: () => {
      const today = get().dayNow();
      if (today !== get().today) set({ today });
    },
    pushToast: (toast) =>
      set((s) => ({ toasts: [...s.toasts, { ...toast, id: deps.idGenerator('toast') }].slice(-MAX_TOASTS) })),
    report: (error) => {
      console.error(error);
      get().pushToast({ message: messageFor(error), kind: 'error' });
    },
    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    openHabitEditor: (habitEditor) => set({ habitEditor }),
    closeHabitEditor: () => set({ habitEditor: null }),
    openEntrySheet: (entrySheet) => set({ entrySheet }),
    closeEntrySheet: () => set({ entrySheet: null }),
  });
