import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAppStore } from '../../../../app/store-context';
import { formatLong } from '../../../../shared/domain/dates';
import type { DateKey } from '../../../../shared/domain/dates';
import { Sheet } from '../../../../shared/ui/Sheet';
import type { Habit } from '../../../habits/domain/habit';
import { entryState, makeEntry, NO, NUMERIC_SKIP, SKIP, UNKNOWN, YES } from '../../domain/entry';
import type { Entry } from '../../domain/entry';

const CHOICES = [
  { label: 'Sí', value: YES },
  { label: 'No', value: NO },
  { label: 'Omitir', value: SKIP },
  { label: 'Sin dato', value: UNKNOWN },
];

const secondary = 'rounded-lg border border-border px-3 py-2 text-sm text-muted hover:bg-surface-2';
const primary = 'rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg';
const field = 'w-full rounded-lg border border-border bg-surface-2 px-3 py-2';

type FormProps = { habit: Habit; date: DateKey; entry: Entry | undefined };

function EntryForm({ habit, date, entry }: FormProps) {
  const saveEntry = useAppStore((s) => s.saveEntry);
  const deleteEntry = useAppStore((s) => s.deleteEntry);
  const close = useAppStore((s) => s.closeEntrySheet);
  const pushToast = useAppStore((s) => s.pushToast);
  const numeric = habit.kind === 'numeric';
  const state = entryState(habit.kind, entry);
  const [choice, setChoice] = useState(entry?.value ?? UNKNOWN);
  const [amount, setAmount] = useState(state === 'amount' ? String(entry?.value) : '');
  const [note, setNote] = useState(entry?.note ?? '');

  const save = (value: number) => {
    saveEntry(habit.id, date, makeEntry(value, note));
    close();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!numeric) return save(choice);
    const text = amount.trim().replace(',', '.');
    // Dejar la cantidad vacía conserva un "omitido".
    if (!text) return save(state === 'skip' ? NUMERIC_SKIP : UNKNOWN);
    const value = Number(text);
    if (!Number.isFinite(value) || value < 0) return pushToast({ message: 'Escribe una cantidad válida', kind: 'error' });
    save(value);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm text-muted">{formatLong(date)}</p>
      {numeric ? (
        <div className="flex items-center gap-3">
          <input
            autoFocus
            inputMode="decimal"
            enterKeyHint="done"
            aria-label="Cantidad"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onFocus={(e) => e.target.select()}
            className={`${field} text-center text-2xl font-bold tabular-nums`}
          />
          {habit.unit && <span className="shrink-0 text-sm text-muted">{habit.unit}</span>}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Estado">
          {CHOICES.map((c) => (
            <button
              key={c.label}
              type="button"
              role="radio"
              aria-checked={choice === c.value}
              onClick={() => setChoice(c.value)}
              className={choice === c.value ? 'rounded-lg border border-accent px-2 py-2 text-sm font-semibold' : secondary}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <textarea aria-label="Nota" placeholder="Nota" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={`${field} text-sm`} />
      <div className="flex flex-wrap items-center justify-end gap-2">
        {numeric && (
          <>
            <button
              type="button"
              onClick={() => {
                deleteEntry(habit.id, date);
                close();
              }}
              className={`${secondary} mr-auto`}
            >
              Borrar
            </button>
            <button type="button" onClick={() => save(NUMERIC_SKIP)} className={secondary}>
              Omitir
            </button>
          </>
        )}
        <button type="submit" className={primary}>
          Guardar
        </button>
      </div>
    </form>
  );
}

export function EntrySheetContainer() {
  const sheet = useAppStore((s) => s.entrySheet);
  const habits = useAppStore((s) => s.habits);
  const entries = useAppStore((s) => s.entries);
  const close = useAppStore((s) => s.closeEntrySheet);
  const habit = habits.find((h) => h.id === sheet?.habitId);
  if (!sheet || !habit) return null;
  return (
    <Sheet title={habit.name} onClose={close}>
      <EntryForm key={`${habit.id}_${sheet.date}`} habit={habit} date={sheet.date} entry={entries[habit.id]?.[sheet.date]} />
    </Sheet>
  );
}
