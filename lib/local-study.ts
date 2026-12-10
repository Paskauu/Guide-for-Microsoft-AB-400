import { lessons, questions } from '../content/index.ts';
import { applyAction, initialState } from './study.ts';
import type { StudyAction, StudyState } from './types.ts';

export const STUDY_KEY = 'guide-for-microsoft-ab-400:study:v1';
const STORE = 'study';
const RECORD = 'progress';

export function createLocalStudy(factory: () => IDBFactory) {
  let connection: Promise<IDBDatabase> | undefined;

  function open() {
    connection ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = factory().open(STUDY_KEY, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch(error => {
      connection = undefined;
      throw error;
    });
    return connection;
  }

  async function record(update?: (before: StudyState) => StudyState) {
    const db = await open();
    return new Promise<StudyState>((resolve, reject) => {
      const tx = db.transaction(STORE, update ? 'readwrite' : 'readonly');
      const store = tx.objectStore(STORE);
      const request = store.get(RECORD);
      let result: StudyState;
      let failure: unknown;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(failure ?? tx.error ?? new Error('The browser could not save the study record.'));
      request.onsuccess = () => {
        try {
          const before = (request.result as StudyState | undefined) ?? initialState();
          result = update ? update(before) : before;
          // The browser serializes write transactions across tabs.
          if (result !== before) store.put(result, RECORD);
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
    });
  }

  return {
    read: () => record(),
    act: (action: StudyAction, clientId: string, now: number, controlToken?: string) =>
      record(before => applyAction(before, action, { clientId, now, controlToken, questions, lessons })),
  };
}

export const localStudy = createLocalStudy(() => window.indexedDB);