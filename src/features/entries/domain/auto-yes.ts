/* Portado de `EntryList.kt` de uhabits-core: rellena con `YES_AUTO` los días que
   la frecuencia da por cumplidos (p. ej. hecho el lunes en un "cada semana"). */

import { addDays, diffDays } from '../../../shared/domain/dates';
import type { DateKey } from '../../../shared/domain/dates';
import type { Frequency } from '../../habits/domain/habit';
import { SKIP, UNKNOWN, YES, YES_AUTO } from './entry';
import type { Days } from './entry';

type Interval = { begin: DateKey; center: DateKey; end: DateKey };

/** `manual` va del más nuevo al más viejo. Cada vez que hay `num` cumplidos
 *  dentro de `den` días se abre un intervalo de `den` días desde el primero. */
const buildIntervals = ({ num, den }: Frequency, manual: readonly DateKey[]): Interval[] => {
  const intervals: Interval[] = [];
  for (let i = num - 1; i < manual.length; i++) {
    const begin = manual[i] as DateKey;
    const center = manual[i - num + 1] as DateKey;
    if (diffDays(begin, center) < den) intervals.push({ begin, center, end: addDays(begin, den - 1) });
  }
  return intervals;
};

/** Recorre hacia el pasado los intervalos que se enciman, para no dejar huecos y
 *  alargar las rachas. */
const snapIntervalsTogether = (intervals: Interval[]): void => {
  for (let i = 1; i < intervals.length; i++) {
    const current = intervals[i] as Interval;
    const newer = intervals[i - 1] as Interval;
    const overlap = diffDays(newer.begin, current.end);
    if (overlap < 0) continue;
    const shift = Math.min(diffDays(current.center, current.end), overlap + 1);
    intervals[i] = { begin: addDays(current.begin, -shift), center: current.center, end: addDays(current.end, -shift) };
  }
};

/** El valor calculado de cada día conocido de un hábito de sí/no. */
export const computeAutoYes = (days: Days, frequency: Frequency): Map<DateKey, number> => {
  const known = Object.keys(days)
    .filter((date) => days[date]?.value !== UNKNOWN)
    .sort()
    .reverse();
  const intervals = buildIntervals(
    frequency,
    known.filter((date) => days[date]?.value === YES),
  );
  snapIntervalsTogether(intervals);

  const computed = new Map<DateKey, number>();
  intervals.forEach(({ begin, end }) => {
    for (let d = begin; d <= end; d = addDays(d, 1)) computed.set(d, YES_AUTO);
  });
  known.forEach((date) => {
    const value = (days[date] as { value: number }).value;
    if (!computed.has(date) || value === SKIP || value === YES) computed.set(date, value);
  });
  return computed;
};
