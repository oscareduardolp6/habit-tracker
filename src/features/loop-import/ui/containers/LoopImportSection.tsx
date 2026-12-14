import { FileArchive } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useAuth } from '../../../../app/auth-context';
import { useAppStore } from '../../../../app/store-context';
import { readBytes } from '../../../../shared/infrastructure/read-file';
import { Sheet } from '../../../../shared/ui/Sheet';
import type { ImportMode } from '../../application/import-loop';
import type { LoopData } from '../../domain/loop-csv';

const button = 'rounded-lg border border-border px-3 py-2 text-sm text-muted hover:bg-surface-2 disabled:opacity-50';
const primary = 'rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-fg disabled:opacity-50';

export function LoopImportSection() {
  const { user } = useAuth();
  const readLoopExport = useAppStore((s) => s.readLoopExport);
  const importLoopData = useAppStore((s) => s.importLoopData);
  const hasHabits = useAppStore((s) => s.habits.length > 0);
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<LoopData | null>(null);
  const [busy, setBusy] = useState(false);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) setPending(readLoopExport(await readBytes(file)));
  };

  const run = async (mode: ImportMode) => {
    if (!pending) return;
    setBusy(true);
    await importLoopData(pending, mode);
    setBusy(false);
    setPending(null);
  };

  return (
    <>
      <button type="button" onClick={() => fileInput.current?.click()} className={`${button} inline-flex items-center gap-2`}>
        <FileArchive size={15} /> Elegir .zip
      </button>
      <input ref={fileInput} type="file" accept=".zip,application/zip" aria-label="Export de Loop" className="hidden" onChange={onFile} />
      <p className="mt-2 text-xs text-faint">El .zip que genera Loop al exportar como CSV.</p>
      {pending && (
        <Sheet title="Importar desde Loop" onClose={() => setPending(null)}>
          <p className="text-sm">
            {pending.habits.length} hábitos, {pending.records} registros.
          </p>
          {!user && (
            <p className="mt-3 rounded-lg border border-border bg-surface-2 p-3 text-sm text-muted">
              Estás en <strong>modo demo</strong>: se guardará solo en este navegador. Inicia sesión antes si lo quieres en tu cuenta.
            </p>
          )}
          {hasHabits && (
            <p className="mt-3 text-sm text-muted">
              Reemplazar borra los hábitos y registros actuales. Agregar los conserva (si ya habías importado, quedarán repetidos).
            </p>
          )}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setPending(null)} className={button}>
              Cancelar
            </button>
            {hasHabits && (
              <button type="button" disabled={busy} onClick={() => void run('append')} className={button}>
                Agregar
              </button>
            )}
            <button type="button" disabled={busy} onClick={() => void run('replace')} className={primary}>
              {hasHabits ? 'Reemplazar todo' : 'Importar'}
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}
