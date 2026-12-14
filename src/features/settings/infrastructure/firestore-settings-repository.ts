import { onSnapshot, setDoc } from 'firebase/firestore';
import { userDoc } from '../../../shared/infrastructure/firestore-collection';
import type { SettingsRepository } from '../domain/ports';
import { parseSettings } from '../domain/settings';

const ref = () => userDoc('meta', 'settings');

export const firestoreSettingsRepository: SettingsRepository = {
  subscribe: (onData, onError) => onSnapshot(ref(), (snap) => onData(parseSettings(snap.data())), onError),
  save: (settings) => setDoc(ref(), settings),
};
