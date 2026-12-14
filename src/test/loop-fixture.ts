/* Export con la forma del de Loop y datos inventados (seis hábitos), leído del
   disco y empaquetado en zip. Sus `Scores.csv` y días `YES_AUTO` los calculó
   el port cuando ya coincidía con un export real (`loop-export.test.ts`). */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { strToU8, zipSync } from 'fflate';
import { parseCsvRecords } from '../features/loop-import/domain/csv';

export const FIXTURE_DIR = join(process.cwd(), 'src/features/loop-import/domain/fixtures');
export const FIXTURE_TODAY = '2026-12-13';

export const readTree = (dir: string, prefix = ''): Record<string, string> =>
  Object.fromEntries(
    readdirSync(join(dir, prefix)).flatMap((name) => {
      const path = prefix ? `${prefix}/${name}` : name;
      return statSync(join(dir, path)).isDirectory()
        ? Object.entries(readTree(dir, path))
        : [[path, readFileSync(join(dir, path), 'utf8')] as const];
    }),
  );

export const fixtureZip = (): Uint8Array =>
  zipSync(Object.fromEntries(Object.entries(readTree(FIXTURE_DIR)).map(([path, text]) => [path, strToU8(text)])));

/** `Scores.csv` de la carpeta con ese número, como fecha → puntuación. */
export const fixtureScores = (files: Record<string, string>, position: number): Map<string, number> => {
  const prefix = String(position).padStart(3, '0');
  const path = Object.keys(files).find((p) => p.startsWith(prefix) && p.endsWith('/Scores.csv')) as string;
  return new Map(parseCsvRecords(files[path] as string).map((r) => [r.Date as string, Number(r.Score)]));
};
