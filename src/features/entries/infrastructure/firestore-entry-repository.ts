/* Un documento por hábito y año (`entries/{habitId}_{YYYY}`) con los días en un
   mapa: un año de un hábito cuesta una lectura y no cientos. */

import { deleteField, FieldPath, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';
import { isDateKey } from '../../../shared/domain/dates';
import { db } from '../../../shared/infrastructure/firebase';
import { asString } from '../../../shared/infrastructure/firestore-parse';
import { userCollection, userDoc } from '../../../shared/infrastructure/firestore-collection';
import { splitByYear, yearKeys, yearOf } from '../domain/book';
import { makeEntry } from '../domain/entry';
import type { Entry } from '../domain/entry';
import type { EntryRepository } from '../domain/ports';

const COLLECTION = 'entries';
const BATCH_LIMIT = 500;

const yearDoc = (habitId: string, year: string) => userDoc(COLLECTION, `${habitId}_${year}`);

type Operation = (batch: ReturnType<typeof writeBatch>) => void;

const commitAll = async (operations: readonly Operation[]): Promise<void> => {
  const commits: Promise<void>[] = [];
  for (let i = 0; i < operations.length; i += BATCH_LIMIT) {
    const batch = writeBatch(db());
    operations.slice(i, i + BATCH_LIMIT).forEach((op) => op(batch));
    commits.push(batch.commit());
  }
  await Promise.all(commits);
};

export const firestoreEntryRepository: EntryRepository = {
  subscribe: (onData, onError) =>
    onSnapshot(
      userCollection(COLLECTION),
      (snap) => {
        const book: Record<string, Record<string, Entry>> = {};
        snap.docs.forEach((d) => {
          const data = d.data();
          const habitId = asString(data.habitId, d.id.slice(0, d.id.lastIndexOf('_')));
          Object.entries((data.days ?? {}) as Record<string, Record<string, unknown>>).forEach(([date, raw]) => {
            if (!isDateKey(date) || typeof raw?.value !== 'number') return;
            (book[habitId] ??= {})[date] = makeEntry(raw.value, asString(raw.note));
          });
        });
        onData(book);
      },
      onError,
    ),
  // `mergeFields` reemplaza el día entero: con `merge: true` sobreviviría una nota borrada.
  set: (habitId, date, entry) =>
    setDoc(
      yearDoc(habitId, yearOf(date)),
      { habitId, year: yearOf(date), days: { [date]: entry } },
      { mergeFields: ['habitId', 'year', new FieldPath('days', date)] },
    ),
  clear: (habitId, date) =>
    setDoc(yearDoc(habitId, yearOf(date)), { days: { [date]: deleteField() } }, { merge: true }),
  saveBook: (book) =>
    commitAll(
      yearKeys(book).map(({ habitId, year }): Operation => {
        const days = splitByYear(book[habitId] ?? {})[year] ?? {};
        return (batch) => void batch.set(yearDoc(habitId, year), { habitId, year, days });
      }),
    ),
  removeYears: (keys) =>
    commitAll(keys.map(({ habitId, year }): Operation => (batch) => void batch.delete(yearDoc(habitId, year)))),
};
