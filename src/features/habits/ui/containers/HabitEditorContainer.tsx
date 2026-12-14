import { useState } from 'react';
import { useAppStore } from '../../../../app/store-context';
import { Sheet } from '../../../../shared/ui/Sheet';
import { DEFAULT_COLOR } from '../../domain/colors';
import type { Habit, HabitDraft } from '../../domain/habit';
import { HabitForm } from '../components/HabitForm';

const NEW_HABIT: HabitDraft = {
  name: '',
  description: '',
  kind: 'boolean',
  frequency: { num: 1, den: 1 },
  unit: '',
  target: 0,
  targetType: 'atLeast',
  color: DEFAULT_COLOR,
};

const button = 'rounded-lg border border-border px-3 py-2 text-sm hover:bg-surface-2';

function Actions({ habit }: { habit: Habit }) {
  const setArchived = useAppStore((s) => s.setArchived);
  const removeHabit = useAppStore((s) => s.removeHabit);
  const close = useAppStore((s) => s.closeHabitEditor);
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <button
        type="button"
        className={`${button} text-muted`}
        onClick={() => {
          setArchived(habit.id, !habit.archived);
          close();
        }}
      >
        {habit.archived ? 'Desarchivar' : 'Archivar'}
      </button>
      <button
        type="button"
        className={`${button} text-danger`}
        onClick={() => {
          if (!confirming) return setConfirming(true);
          removeHabit(habit.id);
          close();
        }}
      >
        {confirming ? '¿Borrar con todo su historial?' : 'Borrar'}
      </button>
    </>
  );
}

export function HabitEditorContainer() {
  const editor = useAppStore((s) => s.habitEditor);
  const habits = useAppStore((s) => s.habits);
  const saveHabit = useAppStore((s) => s.saveHabit);
  const close = useAppStore((s) => s.closeHabitEditor);
  if (!editor) return null;
  const habit = editor.mode === 'edit' ? habits.find((h) => h.id === editor.habitId) : undefined;
  if (editor.mode === 'edit' && !habit) return null;

  return (
    <Sheet title={habit ? 'Editar hábito' : 'Nuevo hábito'} onClose={close}>
      <HabitForm
        key={habit?.id ?? 'new'}
        initial={habit ?? NEW_HABIT}
        isNew={!habit}
        extra={habit && <Actions habit={habit} />}
        onSubmit={(draft) => {
          if (saveHabit(draft, habit?.id)) close();
        }}
      />
    </Sheet>
  );
}
