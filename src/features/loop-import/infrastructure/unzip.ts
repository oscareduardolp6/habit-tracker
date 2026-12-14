import { strFromU8, unzipSync } from 'fflate';

/** Los CSV de un zip, como ruta → texto. Lanza si no es un zip. */
export const unzipCsv = (bytes: Uint8Array): Record<string, string> =>
  Object.fromEntries(
    Object.entries(unzipSync(bytes, { filter: (file) => file.name.endsWith('.csv') })).map(([path, data]) => [
      path,
      strFromU8(data),
    ]),
  );
