import type { DateKey } from '../../../shared/domain/dates';
import type { Habit } from '../../habits/domain/habit';
import { computeAutoYes } from './auto-yes';
import { UNKNOWN } from './entry';
import type { Days } from './entry';

/** Lo que "vale" cada día para puntuación y rachas: en sí/no incluye los
 *  `YES_AUTO`; en cantidad son los registros tal cual. */
export const computeValues = (habit: Pick<Habit, 'kind' | 'frequency'>, days: Days): Map<DateKey, number> => {
  if (habit.kind === 'boolean') return computeAutoYes(days, habit.frequency);
  const values = new Map<DateKey, number>();
  Object.entries(days).forEach(([date, entry]) => {
    if (entry.value !== UNKNOWN) values.set(date, entry.value);
  });
  return values;
};

/** El día más viejo con valor, sin pasar de `today`. */
export const firstDay = (values: ReadonlyMap<DateKey, number>, today: DateKey): DateKey => {
  let first = today;
  values.forEach((_, date) => {
    if (date < first) first = date;
  });
  return first;
};
