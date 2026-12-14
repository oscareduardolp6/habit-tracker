import { habit } from '../../../test/factories';
import { NUMERIC_SKIP, YES } from '../../entries/domain/entry';
import { buildBackup, parseBackup, serializeBackup } from './backup';

const water = habit({ id: 'water', kind: 'numeric', target: 8, unit: 'vasos' });
const book = {
  h1: { '2026-12-01': { value: YES, note: 'a' } },
  water: { '2026-12-01': { value: 3 }, '2026-12-02': { value: NUMERIC_SKIP } },
  ghost: { '2026-12-01': { value: YES } },
};
const backup = buildBackup([habit(), water], book, 123);

const parse = (patch: object) => parseBackup(JSON.stringify({ ...backup, ...patch }));

describe('respaldo', () => {
  it('ida y vuelta, sin registros huérfanos', () => {
    const result = parseBackup(serializeBackup(backup));
    expect(result).toEqual({ ok: true, backup });
    expect(Object.keys(backup.entries)).toEqual(['h1', 'water']);
  });

  it('rechaza el archivo completo ante cualquier irregularidad', () => {
    const bad = [
      { app: 'my-todo-list' },
      { habits: [habit(), habit()] },
      { habits: [{ ...habit(), frequency: { num: 0, den: 1 } }] },
      { entries: { otro: {} } },
      { entries: { h1: { '2026-02-31': { value: YES } } } },
      { entries: { h1: { '2026-12-01': { value: 7 } } } },
    ];
    bad.forEach((patch) => expect(parse(patch), JSON.stringify(patch)).toMatchObject({ ok: false }));
    expect(parseBackup('no es json')).toMatchObject({ ok: false });
    expect(parse({ version: 2 })).toMatchObject({ ok: false, error: expect.stringContaining('versión') });
  });
});
