/* Fechas "de calendario": un registro pertenece a un día, no a un instante. Se
   guarda como `YYYY-MM-DD` en hora local, así "22 de octubre" significa lo mismo
   en el teléfono y en la laptop. Los instantes (`createdAt`) sí son epoch ms. */

export type DateKey = string;

const pad = (n: number): string => String(n).padStart(2, '0');

export const toDateKey = (ms: number): DateKey => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** El día al que `ms` pertenece cuando el día arranca a las `dayStartHour` y no
 *  a medianoche: con 3, la 1:30 a. m. del martes todavía es lunes. */
export const toDayKey = (ms: number, dayStartHour: number): DateKey => {
  const d = new Date(ms);
  d.setHours(d.getHours() - dayStartHour);
  return toDateKey(d.getTime());
};

/** Medianoche local del día. */
export const parseDateKey = (key: DateKey): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};

/** Rechaza formatos raros y días imposibles (2026-02-31). */
export const isDateKey = (value: unknown): value is DateKey =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  toDateKey(parseDateKey(value).getTime()) === value;

export const addDays = (key: DateKey, n: number): DateKey => {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + n);
  return toDateKey(d.getTime());
};

/** Días de `a` a `b` (positivo si `b` es posterior). */
export const diffDays = (a: DateKey, b: DateKey): number =>
  Math.round((parseDateKey(b).getTime() - parseDateKey(a).getTime()) / 86_400_000);

/** 0 = domingo … 6 = sábado. */
export const weekdayOf = (key: DateKey): number => parseDateKey(key).getDay();

/** Todos los días de `from` a `to`, ambos incluidos. */
export const eachDay = (from: DateKey, to: DateKey): DateKey[] => {
  const out: DateKey[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
};

export const startOfMonth = (key: DateKey): DateKey => `${key.slice(0, 7)}-01`;

/** El día 1 del mes que está `n` meses después (o antes) del de `key`. */
export const addMonths = (key: DateKey, n: number): DateKey => {
  const d = parseDateKey(startOfMonth(key));
  d.setMonth(d.getMonth() + n);
  return toDateKey(d.getTime());
};

/** Las semanas (domingo a sábado) de un mes; `null` rellena los huecos. */
export const monthWeeks = (month: DateKey): (DateKey | null)[][] => {
  const first = startOfMonth(month);
  const days = eachDay(first, addDays(addMonths(first, 1), -1));
  const cells: (DateKey | null)[] = [...Array<null>(weekdayOf(first)).fill(null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
};

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-MX', opts);
const shortFmt = fmt({ day: 'numeric', month: 'short' });
const shortYearFmt = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
const weekdayShortFmt = fmt({ weekday: 'short' });
const longFmt = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
const monthShortFmt = fmt({ month: 'short' });
const monthYearFmt = fmt({ month: 'long', year: 'numeric' });

const clean = (s: string): string => s.replace(/\./g, '');
const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** "22 oct" — con año si no es el de `today`. */
export const formatShort = (key: DateKey, today: DateKey): string =>
  clean((key.slice(0, 4) === today.slice(0, 4) ? shortFmt : shortYearFmt).format(parseDateKey(key)));

/** "lun" */
export const formatWeekday = (key: DateKey): string => clean(weekdayShortFmt.format(parseDateKey(key)));

/** "oct" */
export const formatMonthShort = (key: DateKey): string => clean(monthShortFmt.format(parseDateKey(key)));

/** "Octubre 2026" */
export const formatMonthYear = (key: DateKey): string =>
  capitalize(monthYearFmt.format(parseDateKey(key)).replace(' de ', ' '));

/** "Martes 22 de octubre": etiqueta accesible de un día. */
export const formatLong = (key: DateKey): string => capitalize(longFmt.format(parseDateKey(key)).replace(',', ''));
