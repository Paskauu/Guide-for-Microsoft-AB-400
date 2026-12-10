import { localStudy } from './local-study';

/** Reopen the saved snapshot, not today's version of the question bank. */
export async function loadAttempt(id: string, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const attempt = (await localStudy.read()).history.find(entry => entry.id === id);
  signal?.throwIfAborted();
  if (!attempt) throw new Error('This attempt is not saved in this browser.');
  return attempt;
}