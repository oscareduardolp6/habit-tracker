import { FIXTURE_TODAY, fixtureScores, fixtureZip, FIXTURE_DIR, readTree } from '../../../test/loop-fixture';
import { computeValues } from '../../entries/domain/computed';
import { countEntries, NUMERIC_SKIP, YES_AUTO } from '../../entries/domain/entry';
import { computeScores } from '../../entries/domain/scores';
import { unzipCsv } from '../infrastructure/unzip';
import { parseCsv, parseCsvRecords } from './csv';
import { parseLoopExport } from './loop-csv';

let n = 0;
const options = { now: 1, idGenerator: () => `h${++n}` };

const load = () => {
  const result = parseLoopExport(unzipCsv(fixtureZip()), options);
  if (!result.ok) throw new Error(result.error);
  return result.data;
};

describe('parseCsv', () => {
  it('respeta comas, comillas dobladas y saltos de línea dentro de un campo', () => {
    expect(parseCsv('a,b\r\n"uno,\n""dos""",\n')).toEqual([
      ['a', 'b'],
      ['uno,\n"dos"', ''],
    ]);
  });

  it('normaliza los saltos de línea de Windows', () => {
    expect(parseCsv('a\r\n"x\r\ny"\r\n')).toEqual([['a'], ['x\ny']]);
  });
});

describe('parseLoopExport', () => {
  it('lee los hábitos con su tipo, meta y descripción multilínea', () => {
    const { habits } = load();
    expect(habits.map((h) => h.name)).toEqual([
      'Lectura 📚',
      'Comer fruta 🍎',
      'Música 🎵',
      'Tomar agua 💧',
      '☕',
      'Correr 🏃',
    ]);
    expect(habits[0]?.description).toBe('Min: 10 min \nIdeal: 30 min');
    expect(habits[1]?.frequency).toEqual({ num: 2, den: 7 });
    expect(habits[3]).toMatchObject({ kind: 'numeric', unit: 'Vasos', target: 2, targetType: 'atLeast' });
    expect(habits[4]).toMatchObject({ kind: 'numeric', target: 4, targetType: 'atMost', frequency: { num: 1, den: 7 } });
  });

  it('empareja por posición aunque la carpeta pierda acentos, y convierte valores', () => {
    const { habits, entries } = load();
    expect(countEntries('boolean', entries[habits[0]!.id]!)).toEqual({ yes: 128, no: 3, skip: 2, amount: 0 });
    expect(countEntries('boolean', entries[habits[2]!.id]!).yes).toBe(96);
    const water = entries[habits[3]!.id]!;
    expect(Object.values(water).filter((e) => e.value === 1).length).toBeGreaterThan(0);
    expect(Object.values(water).filter((e) => e.value === NUMERIC_SKIP)).toHaveLength(4);
    expect(entries[habits[0]!.id]!['2026-12-13']?.note).toBe('Nota de prueba, con "comillas"');
  });

  it('recalcula los mismos YES_AUTO que Loop', () => {
    const { habits, entries } = load();
    const files = readTree(FIXTURE_DIR);
    for (const [index, folder] of [[1, '002 Comer fruta'], [5, '008 Correr']] as const) {
      const habit = habits[index]!;
      const exported = parseCsvRecords(files[`${folder}/Checkmarks.csv`]!)
        .filter((r) => r.Value === 'YES_AUTO')
        .map((r) => r.Date)
        .sort();
      const computed = [...computeValues(habit, entries[habit.id]!)]
        .filter(([date, value]) => value === YES_AUTO && date <= FIXTURE_TODAY)
        .map(([date]) => date)
        .sort();
      expect(computed).toEqual(exported);
    }
  });

  it('da las puntuaciones esperadas en todos los días', () => {
    const { habits, entries } = load();
    const files = readTree(FIXTURE_DIR);
    [1, 2, 3, 4, 7, 8].forEach((position, index) => {
      const habit = habits[index]!;
      const expected = fixtureScores(files, position);
      const scores = computeScores(habit, computeValues(habit, entries[habit.id]!), FIXTURE_TODAY);
      const wrong = scores.filter((p) => Math.abs(p.score - (expected.get(p.date) ?? p.score)) > 0.01);
      expect(wrong, habit.name).toEqual([]);
      expect(scores.at(-1)?.score).toBeCloseTo(expected.get(FIXTURE_TODAY)!, 2);
    });
  });

  it('rechaza un zip que no es de Loop', () => {
    expect(parseLoopExport({ 'otra.csv': 'a,b' }, options)).toMatchObject({ ok: false });
  });
});
