/* Comparación contra un export real de Loop, descomprimido fuera del repo. Solo
   corre si se indica la carpeta: `LOOP_EXPORT_DIR=<carpeta> npm test`. */

import { fixtureScores, readTree } from '../../../test/loop-fixture';
import { computeValues } from '../../entries/domain/computed';
import { YES_AUTO } from '../../entries/domain/entry';
import { computeScores } from '../../entries/domain/scores';
import { parseCsvRecords } from './csv';
import { parseLoopExport } from './loop-csv';

const dir = process.env.LOOP_EXPORT_DIR;

describe.skipIf(!dir)('export real de Loop', () => {
  it('coincide en puntuaciones y días automáticos', () => {
    const files = readTree(dir as string);
    let n = 0;
    const result = parseLoopExport(files, { now: 1, idGenerator: () => `h${++n}` });
    if (!result.ok) throw new Error(result.error);

    result.data.habits.forEach((habit) => {
      const position = habit.order + 1;
      const path = Object.keys(files).find(
        (p) => p.startsWith(String(position).padStart(3, '0')) && p.endsWith('/Checkmarks.csv'),
      ) as string;
      const exported = parseCsvRecords(files[path] as string);
      const last = exported.map((r) => r.Date as string).sort().at(-1);
      const expected = fixtureScores(files, position);
      const today = [...expected.keys()].sort().at(-1) as string;

      const values = computeValues(habit, result.data.entries[habit.id] ?? {});
      const wrong = computeScores(habit, values, today).filter(
        (p) => Math.abs(p.score - (expected.get(p.date) ?? p.score)) > 0.01,
      );
      expect(wrong, habit.name).toEqual([]);

      if (habit.kind !== 'boolean' || !last) return;
      const mine = [...values].filter(([date, value]) => value === YES_AUTO && date <= last).map(([date]) => date);
      const theirs = exported.filter((r) => r.Value === 'YES_AUTO').map((r) => r.Date as string);
      expect(mine.sort(), habit.name).toEqual(theirs.sort());
    });
  });
});
