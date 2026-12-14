import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { displayColor, HABIT_COLORS } from '../../domain/colors';
import { frequencyLabel } from '../../domain/habit';
import type { HabitDraft, HabitKind, TargetType } from '../../domain/habit';

export type HabitFormProps = {
  initial: HabitDraft;
  /** El tipo solo se elige al crear. */
  isNew: boolean;
  onSubmit: (draft: HabitDraft) => void;
  /** Botones extra (archivar, borrar). */
  extra?: ReactNode;
};

const field = 'w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm';
const small = 'w-16 rounded-lg border border-border bg-surface-2 px-3 py-2 text-center text-sm';
const chip = (on: boolean) =>
  `rounded-lg border px-3 py-1.5 text-sm ${on ? 'border-accent font-semibold' : 'border-border text-muted hover:bg-surface-2'}`;

const PRESETS = [
  { num: 1, den: 1 },
  { num: 3, den: 7 },
  { num: 1, den: 7 },
  { num: 1, den: 14 },
  { num: 1, den: 30 },
];
const PERIODS = [
  { den: 1, label: 'al día' },
  { den: 7, label: 'a la semana' },
  { den: 30, label: 'al mes' },
];

export function HabitForm({ initial, isNew, onSubmit, extra }: HabitFormProps) {
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [kind, setKind] = useState<HabitKind>(initial.kind);
  const [num, setNum] = useState(String(initial.frequency.num));
  const [den, setDen] = useState(String(initial.frequency.den));
  const [unit, setUnit] = useState(initial.unit);
  const [target, setTarget] = useState(initial.kind === 'numeric' ? String(initial.target) : '');
  const [targetType, setTargetType] = useState<TargetType>(initial.targetType);
  const [color, setColor] = useState(initial.color);
  const numeric = kind === 'numeric';
  const period = Number(den);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      description,
      kind,
      frequency: { num: numeric ? 1 : Number(num), den: Number(den) },
      unit,
      target: target.trim() ? Number(target.replace(',', '.')) : NaN,
      targetType,
      color,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {isNew && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" aria-pressed={!numeric} onClick={() => setKind('boolean')} className={chip(!numeric)}>
            Sí o no
          </button>
          <button type="button" aria-pressed={numeric} onClick={() => setKind('numeric')} className={chip(numeric)}>
            Cantidad
          </button>
        </div>
      )}

      <input autoFocus={isNew} aria-label="Nombre" placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} className={field} />
      <textarea aria-label="Descripción" placeholder="Descripción" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={field} />

      {numeric ? (
        <div className="grid grid-cols-2 gap-2">
          <select aria-label="Tipo de meta" value={targetType} onChange={(e) => setTargetType(e.target.value as TargetType)} className={field}>
            <option value="atLeast">Al menos</option>
            <option value="atMost">Como máximo</option>
          </select>
          <input aria-label="Meta" placeholder="Meta" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} className={field} />
          <input aria-label="Unidad" placeholder="Unidad (vasos, km…)" value={unit} onChange={(e) => setUnit(e.target.value)} className={field} />
          <select aria-label="Periodo" value={den} onChange={(e) => setDen(e.target.value)} className={field}>
            {PERIODS.map((p) => (
              <option key={p.den} value={p.den}>
                {p.label}
              </option>
            ))}
            {!PERIODS.some((p) => p.den === period) && <option value={den}>cada {den} días</option>}
          </select>
        </div>
      ) : (
        <fieldset className="space-y-2">
          <legend className="mb-1 text-xs text-muted">Frecuencia</legend>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => {
              const on = Number(num) === p.num && period === p.den;
              return (
                <button
                  key={`${p.num}/${p.den}`}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setNum(String(p.num));
                    setDen(String(p.den));
                  }}
                  className={chip(on)}
                >
                  {frequencyLabel(p)}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted">
            <input aria-label="Veces" inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value)} className={small} />
            veces cada
            <input aria-label="Días" inputMode="numeric" value={den} onChange={(e) => setDen(e.target.value)} className={small} />
            días
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color">
        {HABIT_COLORS.map((c, i) => {
          const on = color.toUpperCase() === c.toUpperCase();
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`Color ${i + 1}`}
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full border-2 ${on ? 'border-fg' : 'border-transparent'}`}
              style={{ backgroundColor: displayColor(c) }}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {extra}
        <button type="submit" className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg">
          Guardar
        </button>
      </div>
    </form>
  );
}
