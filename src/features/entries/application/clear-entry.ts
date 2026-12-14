import type { Deps } from '../../../app/dependencies';
import type { DateKey } from '../../../shared/domain/dates';

export const clearEntry = async (deps: Deps, habitId: string, date: DateKey): Promise<void> =>
  deps.entryRepository.clear(habitId, date);
