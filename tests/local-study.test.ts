import test from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createLocalStudy } from '../lib/local-study.ts';
import { compactState } from '../lib/study.ts';

test('reopening the browser record retains the lesson, answers, and exact finished snapshot', async () => {
  const storage = new IDBFactory();
  const tabA = createLocalStudy(() => storage);
  await tabA.act({ type: 'markStudied', lessonId: 'M01.L01', studied: true }, 'tab-a', 100);
  const started = (await tabA.act({ type: 'start', mode: 'lesson', lessonId: 'M01.L01', moduleIds: ['M01'] }, 'tab-a', 200)).activeAttempt!;
  assert.equal(started.questions.length, 3);
  const first = started.questions[0];
  await tabA.act({ type: 'answer', questionId: first.id, optionId: first.correctOption }, 'tab-a', 300, started.controlToken);

  const tabB = createLocalStudy(() => storage);
  const reopened = await tabB.read();
  assert.deepEqual(reopened.studiedLessonIds, ['M01.L01']);
  assert.equal(reopened.activeAttempt?.answers[first.id].correct, true);
  assert.equal(compactState(reopened, 'tab-b', 400).activeAttempt?.controlToken, undefined);
  const resumed = (await tabB.act({ type: 'resume' }, 'tab-b', 500)).activeAttempt!;
  const beforeRejectedWrite = await tabB.read();
  await assert.rejects(tabA.act({ type: 'pause' }, 'tab-a', 550, started.controlToken), /another tab/i);
  assert.deepEqual(await tabB.read(), beforeRejectedWrite);
  for (const question of resumed.questions.slice(1)) {
    await tabB.act({ type: 'answer', questionId: question.id, optionId: question.correctOption }, 'tab-b', 600, resumed.controlToken);
  }
  await tabB.act({ type: 'finish', attemptId: resumed.id }, 'tab-b', 700, resumed.controlToken);
  const finished = await tabA.read();
  assert.equal(finished.activeAttempt, null);
  assert.equal(finished.history[0].correct, 3);
  assert.deepEqual(finished.history[0].questions, started.questions);
  assert.equal((await createLocalStudy(() => new IDBFactory()).read()).history.length, 0);
});

test('concurrent tabs retain both changes without overwriting each other', async () => {
  const storage = new IDBFactory();
  const first = createLocalStudy(() => storage);
  const second = createLocalStudy(() => storage);
  await Promise.all([
    first.act({ type: 'markStudied', lessonId: 'M01.L01', studied: true }, 'tab-a', 100),
    second.act({ type: 'setTheme', theme: 'dark' }, 'tab-b', 100),
  ]);
  const saved = await first.read();
  assert.equal(saved.revision, 2);
  assert.equal(saved.theme, 'dark');
  assert.deepEqual(saved.studiedLessonIds, ['M01.L01']);
});

test('finishing and reopening a history larger than 5 MiB retains every mock', async () => {
  const storage = new IDBFactory();
  const study = createLocalStudy(() => storage);
  const moduleIds = Array.from({ length: 16 }, (_, i) => `M${String(i + 1).padStart(2, '0')}`);
  for (let i = 0; i < 10; i++) {
    const started = (await study.act({ type: 'start', mode: 'mock', moduleIds, count: 256 }, 'tab', 100 * i)).activeAttempt!;
    await study.act({ type: 'finish', attemptId: started.id }, 'tab', 100 * i + 50, started.controlToken);
  }
  const reopened = await createLocalStudy(() => storage).read();
  assert.equal(reopened.activeAttempt, null);
  assert.equal(reopened.history.length, 10);
  assert(reopened.history.every(attempt => attempt.total === 256));
  assert(Buffer.byteLength(JSON.stringify(reopened)) > 5 * 1024 ** 2);
});
