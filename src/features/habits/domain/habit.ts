/* El hábito y sus reglas (puro). */

export type HabitKind = 'boolean' | 'numeric';
export type TargetType = 'atLeast' | 'atMost';

/** `num` veces cada `den` días. En los de cantidad `num` es 1 y `den` es el
 *  periodo sobre el que se suma la meta (día, semana, mes). */
export type Frequency = { readonly num: number; readonly den: number };

export type Habit = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly kind: HabitKind;
  readonly frequency: Frequency;
  /** `unit`, `target` y `targetType` solo cuentan en los de cantidad. */
  readonly unit: string;
  readonly target: number;
  readonly targetType: TargetType;
  /** Color canónico de la paleta de Loop (ver `colors.ts`). */
  readonly color: string;
  readonly order: number;
  readonly archived: boolean;
  readonly createdAt: number;
  readonly updatedAt: number;
};

/** Lo que se captura en el formulario. */
export type HabitDraft = Pick<
  Habit,
  'name' | 'description' | 'kind' | 'frequency' | 'unit' | 'target' | 'targetType' | 'color'
>;

export const MAX_DENOMINATOR = 365;

const isPositiveInt = (n: number): boolean => Number.isInteger(n) && n >= 1;

export const isFrequency = (f: Frequency): boolean =>
  isPositiveInt(f.num) && isPositiveInt(f.den) && f.num <= f.den && f.den <= MAX_DENOMINATOR;

/** Mensaje para el usuario, o `null` si el borrador se puede guardar. */
export const validateDraft = (draft: HabitDraft): string | null => {
  if (!draft.name.trim()) return 'Ponle un nombre al hábito';
  if (!isFrequency(draft.frequency)) return 'La frecuencia no es válida';
  if (draft.kind === 'numeric' && !(Number.isFinite(draft.target) && draft.target >= 0)) return 'La meta no es válida';
  return null;
};

/** Deja el borrador en su forma canónica: sin espacios y sin campos de cantidad
 *  en los de sí/no. */
export const normalizeDraft = (draft: HabitDraft): HabitDraft => {
  const numeric = draft.kind === 'numeric';
  return {
    name: draft.name.trim(),
    description: draft.description.trim(),
    kind: draft.kind,
    frequency: draft.frequency,
    unit: numeric ? draft.unit.trim() : '',
    target: numeric ? draft.target : 0,
    targetType: numeric ? draft.targetType : 'atLeast',
    color: draft.color,
  };
};

export const sortHabits = (habits: readonly Habit[]): Habit[] =>
  [...habits].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt || a.id.localeCompare(b.id));

export const nextOrder = (habits: readonly Habit[]): number => habits.reduce((max, h) => Math.max(max, h.order + 1), 0);

export const frequencyLabel = ({ num, den }: Frequency): string => {
  if (num === den) return 'Todos los días';
  if (num === 1 && den === 7) return 'Cada semana';
  if (num === 1 && den === 14) return 'Cada dos semanas';
  if (num === 1 && (den === 30 || den === 31)) return 'Cada mes';
  if (num === 1) return `Cada ${den} días`;
  if (den === 7) return `${num} veces por semana`;
  if (den === 30 || den === 31) return `${num} veces por mes`;
  return `${num} veces cada ${den} días`;
};

const PERIODS: Record<number, string> = { 1: 'al día', 7: 'a la semana', 30: 'al mes' };

/** "Al menos 2 lavadas al día" */
export const goalLabel = (habit: Pick<Habit, 'kind' | 'frequency' | 'unit' | 'target' | 'targetType'>): string => {
  if (habit.kind === 'boolean') return frequencyLabel(habit.frequency);
  const limit = habit.targetType === 'atMost' ? 'Como máximo' : 'Al menos';
  const period = PERIODS[habit.frequency.den] ?? `cada ${habit.frequency.den} días`;
  return [limit, String(habit.target), habit.unit, period].filter(Boolean).join(' ');
};

type Json = Record<string, unknown>;

/** Lectura estricta: `null` ante cualquier irregularidad (respaldo). */
export const parseHabit = (raw: unknown): Habit | null => {
  if (typeof raw !== 'object' || raw === null) return null;
  const v = raw as Json;
  const text = (x: unknown): x is string => typeof x === 'string';
  const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
  const f = v.frequency as Json | null | undefined;
  if (!text(v.id) || !v.id || !text(v.name) || !v.name || !text(v.description)) return null;
  if (v.kind !== 'boolean' && v.kind !== 'numeric') return null;
  if (!f || !num(f.num) || !num(f.den) || !isFrequency({ num: f.num, den: f.den })) return null;
  if (!text(v.unit) || !num(v.target) || (v.targetType !== 'atLeast' && v.targetType !== 'atMost')) return null;
  if (!text(v.color) || !num(v.order) || typeof v.archived !== 'boolean') return null;
  if (!num(v.createdAt) || !num(v.updatedAt)) return null;
  return {
    id: v.id,
    name: v.name,
    description: v.description,
    kind: v.kind,
    frequency: { num: f.num, den: f.den },
    unit: v.unit,
    target: v.target,
    targetType: v.targetType,
    color: v.color,
    order: v.order,
    archived: v.archived,
    createdAt: v.createdAt,
    updatedAt: v.updatedAt,
  };
};
