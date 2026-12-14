import type { Deps } from '../../../app/dependencies';
import type { DateKey } from '../../../shared/domain/dates';
import { validationError } from '../../../shared/domain/errors';
import type { Habit } from '../../habits/domain/habit';
import { isBlank, isValidEntry, makeEntry } from '../domain/entry';
import type { Entry } from '../domain/entry';

/** Guarda el registro de un día; uno sin dato ni nota borra el que hubiera. */
export const setEntry = async (deps: Deps, habit: Habit, date: DateKey, entry: Entry): Promise<void> => {
  const clean = makeEntry(entry.value, entry.note);
  if (!isValidEntry(habit.kind, clean)) throw validationError('Ese valor no es válido');
  if (isBlank(clean)) await deps.entryRepository.clear(habit.id, date);
  else await deps.entryRepository.set(habit.id, date, clean);
};
