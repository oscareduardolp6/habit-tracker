import { Download, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useAppStore } from '../../../../app/store-context';
import { toDateKey } from '../../../../shared/domain/dates';
import { readText } from '../../../../shared/infrastructure/read-file';
import { Sheet } from '../../../../shared/ui/Sheet';
import { countRecords } from '../../../entries/domain/book';
import type { Backup } from '../../domain/backup';

const button = 'inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted hover:bg-surface-2';

export function BackupSection() {
  const downloadBackup = useAppStore((s) => s.downloadBackup);
  const readBackup = useAppStore((s) => s.readBackup);
  const restoreBackup = useAppStore((s) => s.restoreBackup);
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [busy, setBusy] = useState(false);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite elegir el mismo archivo otra vez
    if (file) setPending(readBackup(await readText(file)));
  };

  const confirm = async () => {
    if (!pending) return;
    setBusy(true);
    await restoreBackup(pending);
    setBusy(false);
    setPending(null);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void downloadBackup()} className={button}>
          <Download size={15} /> Exportar
        </button>
        <button type="button" onClick={() => fileInput.current?.click()} className={button}>
          <Upload size={15} /> Restaurar
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" aria-label="Archivo de respaldo" className="hidden" onChange={onFile} />
      </div>
      <p className="mt-2 text-xs text-faint">
        Guarda tus hábitos y registros en un archivo. Al restaurar, los datos actuales se reemplazan por los del archivo.
      </p>
      {pending && (
        <Sheet title="Restaurar respaldo" onClose={() => setPending(null)}>
          <p className="text-sm">
            El archivo tiene {pending.habits.length} hábitos y {countRecords(pending.entries)} registros (exportado el{' '}
            {toDateKey(pending.exportedAt)}).
          </p>
          <p className="mt-3 rounded-lg border border-border bg-surface-2 p-3 text-sm text-muted">
            Esto <strong>reemplaza todo</strong>: lo que tienes ahora y no esté en el archivo se borrará.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setPending(null)} className={button}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void confirm()}
              className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-fg disabled:opacity-50"
            >
              Reemplazar todo
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}
