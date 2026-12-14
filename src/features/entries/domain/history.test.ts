import { habit } from '../../../test/factories';
import { computeAutoYes } from './auto-yes';
import { computeValues } from './computed';
import { nextBooleanEntry, NO, NUMERIC_SKIP, SKIP, UNKNOWN, YES, YES_AUTO } from './entry';
import type { Days } from './entry';
import { computeScores } from './scores';
import { bestStreaks, computeStreaks, currentStreak } from './streaks';

const days = (values: Record<string, number>): Days =>
  Object.fromEntries(Object.entries(values).map(([date, value]) => [date, { value }]));

const autoDays = (map: Map<string, number>) =>
  [...map]
    .filter(([, v]) => v === YES_AUTO)
    .map(([d]) => d)
    .sort();

describe('computeAutoYes', () => {
  it('3 veces cada 7 días: la semana queda cumplida al tercer día', () => {
    const map = computeAutoYes(days({ '2026-12-01': YES, '2026-12-03': YES, '2026-12-05': YES }), { num: 3, den: 7 });
    expect(autoDays(map)).toEqual(['2026-12-02', '2026-12-04', '2026-12-06', '2026-12-07']);
  });

  it('1 vez cada 14 días: un cumplido cubre las dos semanas', () => {
    const map = computeAutoYes(days({ '2026-12-01': YES }), { num: 1, den: 14 });
    expect(autoDays(map)).toHaveLength(13);
    expect(map.get('2026-12-14')).toBe(YES_AUTO);
    expect(map.has('2026-12-15')).toBe(false);
  });

  it('no alcanza el número de veces: nada automático', () => {
    const map = computeAutoYes(days({ '2026-12-01': YES, '2026-12-03': YES }), { num: 3, den: 7 });
    expect(autoDays(map)).toEqual([]);
  });

  it('recorre los intervalos encimados hacia el pasado', () => {
    const map = computeAutoYes(days({ '2026-12-01': YES, '2026-12-05': YES }), { num: 1, den: 7 });
    expect(autoDays(map)[0]).toBe('2026-11-28');
    expect(map.get('2026-12-11')).toBe(YES_AUTO);
    expect(map.has('2026-12-12')).toBe(false);
  });

  it('un omitido gana sobre el automático', () => {
    const map = computeAutoYes(days({ '2026-12-01': YES, '2026-12-02': SKIP }), { num: 1, den: 7 });
    expect(map.get('2026-12-02')).toBe(SKIP);
  });
});

describe('computeScores', () => {
  const daily = habit();
  const scoresOf = (h: typeof daily, d: Days, today: string) => computeScores(h, computeValues(h, d), today);

  it('un omitido no cambia la puntuación', () => {
    const points = scoresOf(daily, days({ '2026-12-01': YES, '2026-12-02': SKIP }), '2026-12-02');
    expect(points[1]?.score).toBe(points[0]?.score);
  });

  it('en cantidad suma la ventana del periodo', () => {
    const weekly = habit({ kind: 'numeric', target: 4, frequency: { num: 1, den: 7 } });
    const two = scoresOf(weekly, days({ '2026-12-01': 2, '2026-12-02': 2 }), '2026-12-02');
    const one = scoresOf(weekly, days({ '2026-12-01': 2 }), '2026-12-02');
    expect(two.at(-1)!.score).toBeGreaterThan(one.at(-1)!.score);
  });

  it('"como máximo" arranca en 100 % y baja al pasarse', () => {
    const limit = habit({ kind: 'numeric', target: 1, targetType: 'atMost' });
    expect(scoresOf(limit, days({ '2026-12-01': 0 }), '2026-12-01').at(-1)?.score).toBeCloseTo(1);
    expect(scoresOf(limit, days({ '2026-12-01': 5 }), '2026-12-01').at(-1)!.score).toBeLessThan(1);
    expect(scoresOf(limit, days({ '2026-12-01': NUMERIC_SKIP }), '2026-12-01').at(-1)?.score).toBe(1);
  });
});

describe('rachas', () => {
  const daily = habit();
  const values = computeValues(
    daily,
    days({
      '2026-12-01': YES,
      '2026-12-02': YES,
      '2026-12-03': SKIP,
      '2026-12-04': NO,
      '2026-12-05': YES,
      '2026-12-06': YES,
    }),
  );

  it('omitir no corta la racha; "no" sí', () => {
    const streaks = computeStreaks(daily, values, '2026-12-06');
    expect(streaks.map((s) => s.length)).toEqual([3, 2]);
    expect(bestStreaks(streaks, 1)[0]?.start).toBe('2026-12-01');
  });

  it('la racha actual sigue viva mientras hoy no se falle', () => {
    const streaks = computeStreaks(daily, values, '2026-12-07');
    expect(currentStreak(daily, streaks, values, '2026-12-07')).toBe(2);
    const failed = new Map(values).set('2026-12-07', NO);
    expect(currentStreak(daily, streaks, failed, '2026-12-07')).toBe(0);
    expect(currentStreak(daily, streaks, values, '2026-12-08')).toBe(0);
  });
});

describe('nextBooleanEntry', () => {
  it('cicla sí → no → omitir → vacío conservando la nota', () => {
    const seen = [UNKNOWN, YES, NO, SKIP].map((value) => nextBooleanEntry({ value, note: 'x' }));
    expect(seen.map((e) => e.value)).toEqual([YES, NO, SKIP, UNKNOWN]);
    expect(seen.every((e) => e.note === 'x')).toBe(true);
    expect(nextBooleanEntry(undefined)).toEqual({ value: YES });
  });
});
