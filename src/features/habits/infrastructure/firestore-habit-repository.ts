import { deleteDoc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '../../../shared/infrastructure/firebase';
import { asNumber, asString } from '../../../shared/infrastructure/firestore-parse';
import { userCollection, userDoc } from '../../../shared/infrastructure/firestore-collection';
import { DEFAULT_COLOR } from '../domain/colors';
import { isFrequency } from '../domain/habit';
import type { Habit } from '../domain/habit';
import type { HabitRepository } from '../domain/ports';

const COLLECTION = 'habits';

const toHabit = (id: string, data: Record<string, unknown>): Habit => {
  const raw = (data.frequency ?? {}) as Record<string, unknown>;
  const frequency = { num: asNumber(raw.num, 1), den: asNumber(raw.den, 1) };
  return {
    id,
    name: asString(data.name, 'Sin nombre'),
    description: asString(data.description),
    kind: data.kind === 'numeric' ? 'numeric' : 'boolean',
    frequency: isFrequency(frequency) ? frequency : { num: 1, den: 1 },
    unit: asString(data.unit),
    target: asNumber(data.target),
    targetType: data.targetType === 'atMost' ? 'atMost' : 'atLeast',
    color: asString(data.color, DEFAULT_COLOR),
    order: asNumber(data.order),
    archived: data.archived === true,
    createdAt: asNumber(data.createdAt),
    updatedAt: asNumber(data.updatedAt),
  };
};

const toDoc = ({ id: _id, ...data }: Habit) => data;

/** Firestore admite como máximo 500 operaciones por lote. */
const BATCH_LIMIT = 500;

export const firestoreHabitRepository: HabitRepository = {
  subscribe: (onData, onError) =>
    onSnapshot(userCollection(COLLECTION), (snap) => onData(snap.docs.map((d) => toHabit(d.id, d.data()))), onError),
  save: (habit) => setDoc(userDoc(COLLECTION, habit.id), toDoc(habit)),
  saveMany: async (habits) => {
    const commits: Promise<void>[] = [];
    for (let i = 0; i < habits.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db());
      habits.slice(i, i + BATCH_LIMIT).forEach((h) => batch.set(userDoc(COLLECTION, h.id), toDoc(h)));
      commits.push(batch.commit());
    }
    await Promise.all(commits);
  },
  remove: (id) => deleteDoc(userDoc(COLLECTION, id)),
};
