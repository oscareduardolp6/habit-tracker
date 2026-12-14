import type { Deps } from '../../../app/dependencies';
import type { Settings } from '../domain/settings';

export const updateSettings = async (deps: Deps, settings: Settings): Promise<void> =>
  deps.settingsRepository.save(settings);
