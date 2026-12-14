import { createLocalValue } from '../../../shared/infrastructure/local-storage';
import type { SettingsRepository } from '../domain/ports';
import { DEFAULT_SETTINGS, parseSettings } from '../domain/settings';
import type { Settings } from '../domain/settings';

export const createLocalSettingsRepository = (key: string): SettingsRepository => {
  const store = createLocalValue<Settings>(
    key,
    () => DEFAULT_SETTINGS,
    (raw): raw is Settings => typeof raw === 'object' && raw !== null,
  );
  return {
    subscribe: (onData) => store.subscribe((value) => onData(parseSettings(value))),
    save: async (settings) => store.set(settings),
  };
};
