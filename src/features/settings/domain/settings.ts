export type Settings = {
  /** 0–6: antes de esta hora todavía es el día anterior. */
  readonly dayStartHour: number;
  /** Cuántos días recientes muestra la lista principal. */
  readonly daysShown: number;
};

export const DEFAULT_SETTINGS: Settings = { dayStartHour: 0, daysShown: 5 };

export const DAY_START_HOURS: readonly number[] = [0, 1, 2, 3, 4, 5, 6];
export const DAYS_SHOWN_OPTIONS: readonly number[] = [3, 4, 5, 6, 7];

const pick = (raw: unknown, options: readonly number[], fallback: number): number =>
  typeof raw === 'number' && options.includes(raw) ? raw : fallback;

export const parseSettings = (raw: unknown): Settings => {
  const v = (raw ?? {}) as Record<string, unknown>;
  return {
    dayStartHour: pick(v.dayStartHour, DAY_START_HOURS, DEFAULT_SETTINGS.dayStartHour),
    daysShown: pick(v.daysShown, DAYS_SHOWN_OPTIONS, DEFAULT_SETTINGS.daysShown),
  };
};
