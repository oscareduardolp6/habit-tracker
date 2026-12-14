/* Cómo se ve un día: lo comparten la lista principal y el calendario. */

import type { Habit } from '../../habits/domain/habit';
import { entryState, NUMERIC_SKIP, YES_AUTO } from './entry';
import type { Entry } from './entry';

export type MarkState = 'yes' | 'auto' | 'no' | 'skip' | 'amount' | 'empty';

export type DayMarkModel = {
  readonly state: MarkState;
  /** La cantidad, ya formateada (solo `amount`). */
  readonly text: string;
  /** La cantidad cumple la meta del día. */
  readonly met: boolean;
  readonly hasNote: boolean;
  /** Para el lector de pantalla. */
  readonly description: string;
};

export const formatAmount = (n: number): string => String(Math.round(n * 100) / 100);

const NAMES = { yes: 'sí', auto: 'cumplido por frecuencia', no: 'no', skip: 'omitido', empty: 'sin registro' };

export const dayMark = (habit: Habit, entry: Entry | undefined, computed: number | undefined): DayMarkModel => {
  const stored = entryState(habit.kind, entry);
  const state: MarkState =
    habit.kind === 'boolean' && computed === YES_AUTO && stored !== 'skip' ? 'auto' : stored;
  const hasNote = Boolean(entry?.note);
  let text = '';
  let met = false;
  if (state === 'amount' && entry && entry.value !== NUMERIC_SKIP) {
    text = formatAmount(entry.value);
    // Con metas semanales o mensuales, un día suelto no "cumple" por sí solo.
    const perDay = habit.target / habit.frequency.den;
    met = habit.targetType === 'atLeast' ? entry.value >= perDay && entry.value > 0 : entry.value <= habit.target;
  }
  const name = state === 'amount' ? [text, habit.unit].filter(Boolean).join(' ') : NAMES[state];
  return { state, text, met, hasNote, description: hasNote ? `${name}, con nota` : name };
};
