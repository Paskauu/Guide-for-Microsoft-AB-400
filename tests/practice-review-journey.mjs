import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Practice portion of the shared practice/review journey. The legacy record
// must come from the pinned predecessor's commands, not the app under test.
export async function practiceJourney({ cdp, js, text, click, key, visit, at, waitFor, reload, viewport, screenshot }) {
  assert.ok(process.env.PRACTICE_LEGACY_RECORD, 'Set PRACTICE_LEGACY_RECORD to the predecessor-produced fixture');
  const legacy = JSON.parse(await readFile(process.env.PRACTICE_LEGACY_RECORD, 'utf8'));
  async function storage(seed) {
    const { result, exceptionDetails } = await cdp('Runtime.evaluate', {
      expression: `new Promise((resolve, reject) => {
        const request = indexedDB.open('guide-for-microsoft-ab-400:study:v1', 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const seed = ${JSON.stringify(seed)};
          const db = request.result;
          const tx = db.transaction('study', seed ? 'readwrite' : 'readonly');
          const store = tx.objectStore('study');
          const read = store.get('progress');
          read.onsuccess = () => {
            if (!seed) return;
            if (read.result) tx.abort();
            else store.add(seed, 'progress');
          };
          tx.oncomplete = () => { db.close(); resolve(read.result); };
          tx.onabort = () => { db.close(); reject(tx.error ?? 'Expected an empty disposable record'); };
        };
      })`, awaitPromise: true, returnByValue: true,
    });
    assert.equal(exceptionDetails, undefined, JSON.stringify(exceptionDetails));
    return result.value;
  }
  await checkRuleReturnFocus({ js, text, click, key, visit, at, waitFor, viewport, screenshot });
  // The wrong-answer focus probe must not contaminate the predecessor fixture.
  const { origin, pathname } = await js('({ origin: location.origin, pathname: location.pathname })');
  await cdp('Page.navigate', { url: 'about:blank' });
  await waitFor(() => js('location.href === "about:blank"'), 'detach before resetting disposable probe data');
  await cdp('Storage.clearDataForOrigin', { origin, storageTypes: 'indexeddb' });
  await cdp('Page.navigate', { url: origin + pathname });
  await waitFor(async () => (await text('.sync-indicator')) === 'Saved locally', 'fresh store for predecessor fixture');
  await storage(legacy);
  await reload();
  assert.deepEqual(await storage(), legacy);
  assert.equal(legacy.revision, 31);
  assert.equal(legacy.theme, 'dark');
  assert.deepEqual(legacy.readingPosition, { lessonId: 'M03.L01', sectionId: 'json-types' });
  assert.deepEqual(legacy.studiedLessonIds, ['M01.L01', 'M01.L02', 'M01.L03', 'M01.L04', 'M01.L05']);
  assert.deepEqual(legacy.completedModuleIds, ['M01']);
  assert.deepEqual(legacy.history.map(({ id, mode, correct, total }) => ({ id, mode, correct, total })), [
    { id: 'fixture-finished-module', mode: 'module', correct: 16, total: 16 },
  ]);
  assert.equal(legacy.activeAttempt.id, 'fixture-active-mock');
  assert.equal(legacy.activeAttempt.mode, 'mock');
  assert.equal(legacy.activeAttempt.running, false);
  assert.equal(legacy.activeAttempt.elapsedMs, 400);
  assert.equal(legacy.activeAttempt.durationMs, 17 * 60_000);
  assert.equal(legacy.activeAttempt.currentQuestionId, 'M03.Q16');
  assert.deepEqual(legacy.activeAttempt.answers, { 'M03.Q01': { optionId: 'a' }, 'M03.Q16': { optionId: 'b' } });

  async function verifyLegacyUi() {
    await visit('home', 'Update one');
    assert.equal(await js('document.documentElement.dataset.theme'), 'dark');
    assert.equal(await text('main .button.primary'), 'Continue lesson');
    await waitFor(() => js('scrollY === 0 && document.querySelector("main .button.primary")?.hash === "#lesson/M03.L01/json-types"'), 'Study settles at saved Continue');
    await click('main .button.primary');
    await waitFor(() => js('location.hash === "#lesson/M03.L01/json-types" && document.activeElement.id === "json-types"'), 'Continue reaches the exact saved section');
    assert.equal(await text('#json-types h2'), 'Read objects, arrays and values in JSON');
    await visit('progress', 'Your progress & review');
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('.stats-row strong'), e => e.textContent)`), ['5/80', '1/16', '1']);
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('.history-list h3'), e => e.innerText.trim())`), ['Module knowledge check · M01']);
    await visit('session', 'One decision at a time.');
    assert.match(await text('main'), /MOCK EXAM · FEEDBACK AT THE END.*M03 · 2 of 3 answered/s);
    assert.equal(await text('.timer small'), 'Paused');
    assert.equal(await text('.pause-cover button'), 'Resume assessment');
  }
  await verifyLegacyUi();
  assert.deepEqual(await storage(), legacy);
  console.log('PASS: predecessor-produced legacy record accepted; exact bookmark, dark theme, flags, finished module and distinct paused mock coexist');

  const rule = 'lesson/M03.L01/update-rule';
  const practice = 'lesson/M03.L01/guided-practice';
  const next = 'lesson/M03.L02';
  const primary = '.pilot-actions .primary';
  const firstId = 'guided-update-omission';
  const secondId = 'guided-update-no-content';
  const first = `form:has(#${firstId})`;
  const second = `form:has(#${secondId})`;
  const check = form => `${form} button[type=submit]`;
  const choice = (form, option) => `${form} label:has(input[value="${option}"])`;
  const feedback = form => `${form} [role=status]`;
  const practiceAtTop = () => waitFor(() => js('document.activeElement.id === "guided-practice" && scrollY === 0'), 'practice heading focus and scroll');
  const openPractice = async () => {
    await click(primary);
    await at(practice);
    await practiceAtTop();
  };
  const advance = async () => {
    await click(primary);
    await at(next);
    await waitFor(async () => (await text('main h1')) === 'Dataverse Web API operations and metadata', 'real next lesson');
  };
  await visit(rule, 'Send only the fields you want to change');
  await waitFor(() => js('document.activeElement.id === "update-rule" && scrollY === 0'), 'rule heading focus and scroll');
  assert.equal(await js(`document.querySelector('${primary}').hash`), `#${practice}`, 'the rule must lead to guided practice');
  await openPractice();
  assert.match(await text(`#${firstId}`), /Maya.*title.*amount and approval/i);
  assert.match(await text(`#${secondId}`), /delivery date.*204 No Content/i);
  for (const form of [first, second]) {
    assert.equal(await js(`document.querySelectorAll('${form} input[type=radio]').length`), 3);
    assert.equal(await text(feedback(form)), '');
    assert.equal(await js(`document.querySelector('${check(form)}').disabled`), true);
    assert.equal(await js(`!!document.querySelector('${form} :checked, ${form} .revealed-correct')`), false);
  }
  await advance();
  assert.deepEqual(await storage(), legacy, 'advancing unanswered must not write');

  await visit(practice, 'Practice the update');
  await viewport(320);
  assert.equal(await js('innerWidth'), 320);
  assert.equal(await js('document.documentElement.scrollWidth'), await js('document.documentElement.clientWidth'));
  await screenshot('guided-practice-unanswered-320-dark');
  await practiceAtTop();
  const { nodes } = await cdp('Accessibility.getFullAXTree');
  assert.deepEqual(nodes.filter(node => node.role?.value === 'radio').map(node => node.name?.value), [
    'Both fields reset to their defaults.', 'Both fields keep their stored values.',
    'The amount stays at $840 and approval changes to Approved.', 'The manager approved the purchase.',
    'No update was saved because the response was empty.', 'The update succeeded, and the response has no body.',
  ]);
  await key('Tab', 'Tab', 9);
  assert.equal(await js(`document.activeElement.matches('${first} input[value="reset-omitted"]')`), true);
  await key(' ', 'Space', 32, ' ');
  assert.equal(await js(`document.querySelector('${first} input:checked').value`), 'reset-omitted');
  assert.equal(await text(feedback(first)), '', 'selecting is not checking');
  assert.deepEqual(await storage(), legacy, 'unchecked choice is not evidence');
  await key('Tab', 'Tab', 9);
  assert.equal(await js(`document.activeElement.matches('${check(first)}:focus-visible')`), true);
  await key('Enter', 'Enter', 13, '\r');
  await waitFor(async () => /Not quite/.test(await text(feedback(first))), 'wrong answer feedback');
  assert.match(await text(feedback(first)), /the omitted amount and approval keep their stored values/i);
  assert.equal(await text(feedback(second)), '');
  const showRule = `${first} a[href^="#${rule}"]`;
  assert.equal(await js(`document.querySelector('${showRule}').hash`), `#${rule}?from=${firstId}`);
  await key('Tab', 'Tab', 9);
  assert.equal(await js(`document.activeElement.matches('${showRule}:focus-visible')`), true);
  await key('Enter', 'Enter', 13, '\r');
  await at(`${rule}?from=${firstId}`);
  await waitFor(() => js('document.activeElement.id === "pilot-rule-omitted-fields"'), 'the exact omission rule receives focus');
  assert.match(await text('#pilot-rule-omitted-fields'), /a field you leave out keeps its stored value/);
  const back = `main a[href="#lesson/M03.L01/${firstId}"]`;
  assert.match(await text(back), /Back to question 1/);
  await key('Tab', 'Tab', 9);
  assert.equal(await js(`document.activeElement.matches('${back}:focus-visible')`), true);
  await key('Enter', 'Enter', 13, '\r');
  await at(`lesson/M03.L01/${firstId}`);
  await waitFor(() => js(`document.activeElement.id === '${firstId}'`), 'return focuses the same question');
  assert.equal(await js(`document.querySelector('${first} input:checked').value`), 'reset-omitted');
  assert.match(await text(feedback(first)), /Not quite.*the omitted amount and approval keep their stored values/is);
  await screenshot('guided-practice-feedback-320-dark');
  await advance();
  const oneChecked = await storage();
  const { guidedChecks: firstCheck, ...legacyAfterWrong } = oneChecked;
  assert.deepEqual(legacyAfterWrong, { ...legacy, revision: legacy.revision + 1 });
  assert.deepEqual(Object.keys(firstCheck), [firstId]);
  console.log('PASS: prediction and application without answer cue; keyboard wrong-answer rule and exact return; advance unanswered or incorrect');

  await viewport(1440);
  await visit(practice, 'Practice the update');
  await practiceAtTop();
  await click(choice(second, 'updated-no-body'));
  await waitFor(() => js(`document.querySelector('${second} input:checked')?.value === 'updated-no-body' && document.querySelector('${check(second)}').matches(':enabled[aria-disabled="false"]')`), 'correct radio selected and Check enabled');
  assert.equal(await text(feedback(second)), '');
  await click(check(second));
  await waitFor(async () => /^Correct/.test(await text(feedback(second))), 'correct feedback');
  assert.match(await text(feedback(second)), /the update succeeded.*no response body.*does not.*approval/is);
  await screenshot('guided-practice-feedback-1440-dark');

  const progress = '[aria-labelledby="guided-practice-progress"]';
  await visit('progress', 'Your progress & review');
  assert.match(await text(progress), /Guided practice.*2 checked.*1\/2 correct/s);
  await reload();
  await waitFor(async () => /2 checked.*1\/2 correct/s.test(await text(progress)), 'separate Progress survives reload');
  const { revision, guidedChecks, ...unchangedLegacy } = await storage();
  assert.equal(revision, legacy.revision + 2);
  const { revision: oldRevision, ...expectedLegacy } = legacy;
  assert.equal(oldRevision, 31);
  assert.deepEqual(unchangedLegacy, expectedLegacy, 'full legacy record survives practice and reload');
  assert.deepEqual(Object.keys(guidedChecks).sort(), [secondId, firstId]);
  assert.deepEqual(guidedChecks[firstId], { optionId: 'reset-omitted', checkedAt: firstCheck[firstId].checkedAt });
  assert.equal(guidedChecks[secondId].optionId, 'updated-no-body');
  assert.ok(Number.isFinite(guidedChecks[firstId].checkedAt) && guidedChecks[secondId].checkedAt >= guidedChecks[firstId].checkedAt);
  await visit(`lesson/M03.L01/${firstId}`, 'Practice the update');
  assert.match(await text(feedback(first)), /Not quite/);
  assert.match(await text(feedback(second)), /^Correct/);
  assert.equal(await js(`document.querySelector('${second} input:checked').value`), 'updated-no-body');
  await verifyLegacyUi();
  console.log('PASS: reload retains exactly both guided checks and all legacy data; separate 2 checked and 1/2 correct');

  // Deliberately resume only after the exact paused-record comparison above.
  await waitFor(() => js('scrollY === 0'), 'paused assessment settles before Resume');
  await click('.pause-cover button');
  await waitFor(() => js('document.querySelector(".answer-options input:checked")?.value === "b"'), 'the original mock resumes with the saved answer');
  assert.match(await text('.question-topline'), /QUESTION 2 OF 3/);
  assert.equal(await text('.question-prompt'), legacy.activeAttempt.questions[1].prompt);
  const resumed = (await storage()).activeAttempt;
  assert.equal(resumed.id, 'fixture-active-mock');
  assert.equal(resumed.running, true);
  assert.notEqual(resumed.controlToken, legacy.activeAttempt.controlToken);
  assert.deepEqual(resumed.answers, legacy.activeAttempt.answers);
  await waitFor(() => js('document.activeElement.matches(".question-prompt")'), 'resumed question receives focus before Pause');
  await click('.assessment-layout button:has(svg.lucide-pause)');
  await waitFor(async () => (await text('.timer small')) === 'Paused', 'pause control still works');
  console.log('PASS: existing mock can take control and render the original question and saved answer only after explicit Resume');
}

async function checkRuleReturnFocus({ js, text, click, key, visit, at, waitFor, viewport, screenshot }) {
  const lesson = 'lesson/M03.L01';
  const question = 'guided-update-no-content';
  const rule = 'pilot-rule-no-content';
  const form = `form:has(#${question})`;
  const submit = `${form} button[type=submit]`;
  const ruleHref = `${lesson}/update-rule?from=${question}`;
  const backHref = `${lesson}/${question}`;
  const enter = () => key('Enter', 'Enter', 13, '\r');
  const tabTo = async selector => {
    await key('Tab', 'Tab', 9);
    assert.ok(await js(`document.activeElement.matches(${JSON.stringify(`${selector}:focus-visible`)})`), `Tab reaches ${selector}`);
  };
  const focus = id => waitFor(() => js(`document.activeElement.id === '${id}'`), `${id} receives focus`);
  const failures = [];
  async function measure(id, width, height) {
    await focus(id);
    const bounds = await js(`(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const target = document.getElementById('${id}');
      const headerBottom = document.querySelector('.topbar').getBoundingClientRect().bottom;
      const range = document.createRange();
      range.selectNodeContents(target);
      const line = [...range.getClientRects()].find(rect => rect.width && rect.height);
      return { viewport: [innerWidth, innerHeight], headerBottom, scrollY,
        targetTop: target.getBoundingClientRect().top, lineTop: line.top, lineBottom: line.bottom,
        focused: document.activeElement === target,
        hit: target.contains(document.elementFromPoint(line.x + line.width / 2, line.y + line.height / 2)) };
    })()`);
    assert.deepEqual(bounds.viewport, [width, height]);
    console.log(`FOCUS ${width}x${height} ${id}: ${JSON.stringify(bounds)}`);
    if (!(bounds.focused && bounds.lineTop >= bounds.headerBottom && bounds.lineBottom <= height && bounds.hit)) {
      failures.push(`${width}x${height} ${id}`);
    }
    await screenshot(`focus-${width}x${height}-${id}`);
  }
  await visit(`${lesson}/guided-practice`, 'Practice the update');
  await waitFor(() => js('document.activeElement.id === "guided-practice" && scrollY === 0'), 'practice heading focus and scroll');
  await click(`${form} label:has(input[value="nothing-saved"])`);
  await waitFor(() => js(`document.querySelector('${form} input:checked')?.value === 'nothing-saved' && document.querySelector('${submit}').matches(':enabled[aria-disabled="false"]')`), 'wrong question 2 choice selected and Check enabled');
  await click(submit);
  await waitFor(async () => /Not quite.*update succeeded/s.test(await text(`${form} [role=status]`)), 'wrong question 2 feedback');

  for (const [width, height] of [[1440, 900], [320, 180]]) {
    await viewport(width, height);
    if (width === 320) await tabTo(submit); // Checked, but still keyboard-focusable.
    await tabTo(`${form} a[href="#${ruleHref}"]`);
    await enter();
    await at(ruleHref);
    await measure(rule, width, height);
    assert.match(await text(`#${rule}`), /204 No Content.*update succeeded/s);
    const back = `main a[href="#${backHref}"]`;
    assert.equal(await text(back), 'Back to question 2');
    await tabTo(back);
    await enter();
    await at(backHref);
    await measure(question, width, height);
    assert.equal(await js(`document.querySelector('${form} input:checked')?.value`), 'nothing-saved');
    assert.match(await text(`${form} [role=status]`), /Not quite.*update succeeded/s);
  }
  assert.deepEqual(failures, [], 'Question 2 rule and return must each expose focused text below the sticky header');
  console.log('PASS: keyboard question 2 rule and exact return expose focused text at 1440×900 and 320×180');
  await viewport(1440);
}