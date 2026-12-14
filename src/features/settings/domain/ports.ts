import type { Unsubscribe } from '../../../shared/domain/ports';
import type { Settings } from './settings';

export type SettingsRepository = {
  subscribe: (onData: (settings: Settings) => void, onError?: (cause: unknown) => void) => Unsubscribe;
  save: (settings: Settings) => Promise<void>;
};
