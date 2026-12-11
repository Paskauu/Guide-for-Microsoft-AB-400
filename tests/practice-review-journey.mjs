import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// One shared practice/review journey. The legacy record must come from the
// pinned predecessor's commands, not the app under test.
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
  const beforeUtcMidnight = '2026-01-15T23:59:00Z'; // Jan 15, 15:59 in Los Angeles
  const beforeLocalMidnight = '2026-01-16T07:58:00Z'; // Jan 15, 23:58
  const afterLocalMidnight = '2026-01-16T08:02:00Z'; // Jan 16, 00:02
  const reviewOffer = 'section[aria-labelledby="guided-review-offer"]';
  const reviewLink = `${reviewOffer} a`;
  const reviewFirst = 'review/recall-omitted-fields';
  const reviewSecond = 'review/recall-no-content';
  let clockScript;
  async function setClock(instant, local) {
    if (clockScript) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: clockScript });
    // Freeze wall time only; real animation, focus, input and IndexedDB still run.
    const source = `(() => {
      const clock = window.__reviewClock ??= { real: Date };
      clock.now = clock.real.parse(${JSON.stringify(instant)});
      window.Date = new Proxy(clock.real, {
        construct: (target, args) => new target(...(args.length ? args : [clock.now])),
        apply: () => new clock.real(clock.now).toString(),
        get: (target, key) => key === 'now' ? () => clock.now : Reflect.get(target, key),
      });
    })()`;
    ({ identifier: clockScript } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source, runImmediately: true }));
    assert.deepEqual(await js(`(() => { const d = new Date(); return [d.toISOString(), d.getDate(), d.getHours(), d.getMinutes(), d.getTimezoneOffset(), Date.now()]; })()`),
      [new Date(instant).toISOString(), ...local, 480, Date.parse(instant)]);
  }
  const noOffer = () => js(`!document.querySelector(${JSON.stringify(reviewOffer)})`);
  async function resetTo(seed) {
    await cdp('Page.navigate', { url: 'about:blank' });
    await waitFor(() => js('location.href === "about:blank"'), 'detach before resetting disposable data');
    await cdp('Storage.clearDataForOrigin', { origin, storageTypes: 'indexeddb' });
    await cdp('Page.navigate', { url: origin + pathname });
    await waitFor(async () => (await text('.sync-indicator')) === 'Saved locally', 'fresh disposable store');
    assert.equal(await noOffer(), true, 'fresh Study has no review section to reserve space');
    await storage(seed);
    await reload();
    assert.deepEqual(await storage(), seed);
  }
  assert.equal(await noOffer(), true, 'fresh Study has no review section to reserve space');
  assert.equal(await js('document.activeElement.tagName'), 'BODY', 'initial Study does not move focus');
  console.log('PASS: fresh Study does not move focus');
  await checkRuleReturnFocus({ js, text, click, key, visit, at, waitFor, viewport, screenshot });
  // The wrong-answer focus probe must not contaminate the predecessor fixture.
  const { origin, pathname } = await js('({ origin: location.origin, pathname: location.pathname })');
  await cdp('Emulation.setTimezoneOverride', { timezoneId: 'America/Los_Angeles' });
  await setClock(beforeUtcMidnight, [15, 15, 59]);
  await resetTo(legacy);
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
    await waitFor(() => js('location.hash === "#lesson/M03.L01/json-types" && document.activeElement.matches("#json-types > h2")'), 'Continue focuses the exact saved section heading');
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
  assert.equal(await noOffer(), true);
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
    await waitFor(() => js('document.activeElement.id === "see-the-queue"'), 'real next lesson opens its guided example');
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
  assert.deepEqual(firstCheck, { [firstId]: { optionId: 'reset-omitted', checkedAt: Date.parse(beforeUtcMidnight) } });
  console.log('PASS: prediction and application without answer cue; keyboard wrong-answer rule and exact return; advance unanswered or incorrect');

  await setClock(beforeLocalMidnight, [15, 23, 58]);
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
  const afterPractice = await storage();
  const { revision, guidedChecks, ...unchangedLegacy } = afterPractice;
  assert.equal(revision, legacy.revision + 2);
  const { revision: oldRevision, ...expectedLegacy } = legacy;
  assert.equal(oldRevision, 31);
  assert.deepEqual(unchangedLegacy, expectedLegacy, 'full legacy record survives practice and reload');
  assert.deepEqual(Object.keys(guidedChecks).sort(), [secondId, firstId]);
  assert.deepEqual(guidedChecks[firstId], firstCheck[firstId]);
  assert.deepEqual(guidedChecks[secondId], { optionId: 'updated-no-body', checkedAt: Date.parse(beforeLocalMidnight) });
  await visit(`lesson/M03.L01/${firstId}`, 'Practice the update');
  assert.match(await text(feedback(first)), /Not quite/);
  assert.match(await text(feedback(second)), /^Correct/);
  assert.equal(await js(`document.querySelector('${second} input:checked').value`), 'updated-no-body');
  await verifyLegacyUi();
  console.log('PASS: reload retains exactly both guided checks and all legacy data; separate 2 checked and 1/2 correct');

  async function openStudy() {
    await visit('home', 'Update one');
    await waitFor(() => js('scrollY === 0'), 'Study scroll settles before interacting with the offer');
    assert.equal(await text('main .button.primary'), 'Continue lesson');
    assert.equal(await js('document.querySelector("main .button.primary").hash'), '#lesson/M03.L01/json-types');
  }
  async function expectOffer(route) {
    await openStudy();
    await waitFor(() => js(`document.querySelector(${JSON.stringify(reviewLink)})?.hash === '#${route}'`), `oldest local-day review offer #${route}`);
    assert.equal(await text(reviewLink), 'Start review');
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('main .button.primary, ${reviewLink}'), a => [a.hash, a.classList.contains('primary')])`),
      [['#lesson/M03.L01/json-types', true], [`#${route}`, false]], 'Continue stays first and primary; one secondary review follows');
  }
  await openStudy();
  assert.equal(await noOffer(), true, 'a UTC date change on the same local day is not due');
  await screenshot('guided-review-same-local-day-1440-dark');
  await cdp('Page.navigate', { url: `${origin}${pathname}#${reviewFirst}` });
  await at(reviewFirst);
  await waitFor(() => js('document.querySelector("main h1")?.id !== "study-title"'), 'direct same-day review route settles');
  assert.equal(await js('!!document.querySelector("main .pilot-question")'), false, 'a copied same-day hash cannot open a check');
  assert.deepEqual(await storage(), afterPractice);
  console.log('PASS: no review section for fresh/no-evidence/same-day Study; UTC midnight does not qualify and a direct same-day hash cannot check');

  await setClock(afterLocalMidnight, [16, 0, 2]);
  await expectOffer(reviewFirst); // Same document; no scheduler and no 24-hour wait.
  console.log('PASS: local midnight qualifies the oldest check after less than a day; Continue is still primary');

  const reviewForm = '.pilot-review form';
  const backToStudy = '.pilot-review a[href="#home"]';
  const reviewHeadingFocused = () => waitFor(() => js('document.activeElement.id === "guided-review-title" && scrollY === 0'), 'review heading has focus at top');
  async function openReview(route, scenario) {
    await click(reviewLink);
    await at(route);
    await reviewHeadingFocused();
    assert.match(await text(`${reviewForm} h2`), scenario);
    assert.equal(await text(feedback(reviewForm)), '');
    assert.equal(await js(`document.querySelector('${check(reviewForm)}').disabled`), true);
    assert.equal(await js(`document.querySelectorAll('${reviewForm} input[type=radio]:enabled').length`), 3);
    assert.equal(await js(`!!document.querySelector('${reviewForm} :checked, ${reviewForm} .revealed-correct')`), false);
  }
  await screenshot('guided-review-due-1440-dark');
  await viewport(320, 360);
  await openReview(reviewFirst, /PR-2308.*new amount.*delivery date/i);
  console.log('PASS: entering review focuses the Optional review heading');
  assert.equal(await js('innerWidth'), 320);
  assert.equal(await js('document.documentElement.scrollWidth'), await js('document.documentElement.clientWidth'));
  const { nodes: reviewNodes } = await cdp('Accessibility.getFullAXTree');
  assert.deepEqual(reviewNodes.filter(node => node.role?.value === 'radio').map(node => node.name?.value), [
    'The delivery date stays, but approval resets to Pending.',
    'Both the delivery date and approval are cleared.',
    'Both the delivery date and approval stay the same.',
  ]);
  await key('Tab', 'Tab', 9);
  assert.ok(await js(`document.activeElement.matches('${reviewForm} input[value="approval-resets"]:focus-visible')`));
  await key(' ', 'Space', 32, ' ');
  assert.equal(await js(`document.querySelector('${reviewForm} input:checked')?.value`), 'approval-resets');
  assert.equal(await text(feedback(reviewForm)), '');
  await key('Tab', 'Tab', 9);
  assert.ok(await js(`document.activeElement.matches('${check(reviewForm)}:focus-visible')`));
  await key('Tab', 'Tab', 9);
  assert.ok(await js(`document.activeElement.matches('${backToStudy}:focus-visible')`));
  await key('Enter', 'Enter', 13, '\r');
  await at('home');
  await waitFor(() => js('scrollY === 0 && !!document.getElementById("study-title")'), 'keyboard return settles at Study');
  const returnFocus = await js(`(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const target = document.activeElement;
    const bounds = target.getBoundingClientRect();
    return { tag: target.tagName, id: target.id, visible: target.matches(':focus-visible') &&
      getComputedStyle(target).outlineStyle !== 'none' &&
      bounds.top >= document.querySelector('.topbar').getBoundingClientRect().bottom && bounds.bottom <= innerHeight };
  })()`);
  console.log(`FOCUS Back to Study: ${JSON.stringify(returnFocus)}`);
  await screenshot('guided-review-return-focus-320-dark');
  await key('Tab', 'Tab', 9);
  assert.ok(await js('document.activeElement.matches("main .button.primary:focus-visible")'), 'next Tab reaches Continue');
  assert.equal(await js('document.activeElement.hash'), '#lesson/M03.L01/json-types');
  console.log('PASS: first Tab after returning reaches the exact saved Continue');
  assert.equal(await js(`document.querySelector(${JSON.stringify(reviewLink)})?.hash`), `#${reviewFirst}`);
  assert.deepEqual(await storage(), afterPractice, 'leaving a selected but unchecked review does not write');
  assert.deepEqual(returnFocus, { tag: 'H1', id: 'study-title', visible: true }, 'Back to Study must visibly focus the Study heading');
  console.log('PASS: keyboard Back to Study visibly focuses the Study heading without dismissing or writing');
  await openReview(reviewFirst, /PR-2308/);
  await key('Tab', 'Tab', 9);
  await key(' ', 'Space', 32, ' ');
  assert.equal(await js(`document.querySelector('${reviewForm} input:checked')?.value`), 'approval-resets');
  await key('Tab', 'Tab', 9);
  assert.ok(await js(`document.activeElement.matches('${check(reviewForm)}:enabled:focus-visible')`));
  await key('Enter', 'Enter', 13, '\r');
  await waitFor(async () => /^Not quite/.test(await text(feedback(reviewForm))), 'wrong review feedback');
  assert.match(await text(feedback(reviewForm)), /omitted delivery date and approval keep their stored values/);
  await screenshot('guided-review-wrong-320-dark');
  const reviewRule = `${rule}?from=recall-omitted-fields`;
  const firstReviewRule = `${reviewForm} a[href="#${reviewRule}"]`;
  await key('Tab', 'Tab', 9);
  assert.ok(await js(`document.activeElement.matches('${firstReviewRule}:focus-visible')`));
  await key('Enter', 'Enter', 13, '\r');
  await at(reviewRule);
  await waitFor(() => js('document.activeElement.id === "pilot-rule-omitted-fields"'), 'exact omission rule from review');
  assert.match(await text('#pilot-rule-omitted-fields'), /a field you leave out keeps its stored value/);
  const backToAnswer = `main a[href="#${reviewFirst}"]`;
  assert.equal(await text(backToAnswer), 'Back to review answer');
  await key('Tab', 'Tab', 9);
  assert.ok(await js(`document.activeElement.matches('${backToAnswer}:focus-visible')`));
  await key('Enter', 'Enter', 13, '\r');
  await at(reviewFirst);
  await reviewHeadingFocused();
  assert.match(await text(feedback(reviewForm)), /^Not quite/);
  await reload();
  await reviewHeadingFocused();
  assert.match(await text(feedback(reviewForm)), /^Not quite.*omitted delivery date and approval/s);
  assert.equal(await js(`document.querySelector('${reviewForm} input:checked')?.value`), 'approval-resets');
  const afterWrongReview = { ...afterPractice, revision: revision + 1, guidedReviewChecks: {
    'recall-omitted-fields': { optionId: 'approval-resets', checkedAt: Date.parse(afterLocalMidnight) },
  } };
  assert.deepEqual(await storage(), afterWrongReview, 'only review evidence changed across check, rule, return, and reload');
  await click(backToStudy);
  await expectOffer(reviewSecond);
  console.log('PASS: unanswered review remains due without moving the bookmark; wrong check persists, rotates to the second case, and keyboard reaches exact rule and saved answer');

  await viewport(1440);
  await openReview(reviewSecond, /PR-2417.*shipping address.*204 No Content/);
  await click(choice(reviewForm, 'address-saved'));
  assert.equal(await text(feedback(reviewForm)), '');
  await click(check(reviewForm));
  await waitFor(async () => /^Correct/.test(await text(feedback(reviewForm))), 'correct review feedback');
  assert.match(await text(feedback(reviewForm)), /204 confirms the update without returning a body.*does not report a purchase approval/);
  assert.equal(await js(`!!document.querySelector('${reviewForm} a')`), false);
  await click(backToStudy);
  await openStudy();
  assert.equal(await noOffer(), true);
  await reload();
  assert.equal(await noOffer(), true, 'handled queue has no blank section across reload');
  const afterBothReviews = { ...afterWrongReview, revision: revision + 2, guidedReviewChecks: {
    ...afterWrongReview.guidedReviewChecks,
    'recall-no-content': { optionId: 'address-saved', checkedAt: Date.parse(afterLocalMidnight) },
  } };
  assert.deepEqual(await storage(), afterBothReviews, 'both reviews preserve all original practice and assessment data');
  await visit(reviewSecond, 'Optional review');
  assert.match(await text(feedback(reviewForm)), /^Correct/);
  await visit('progress', 'Your progress & review');
  assert.match(await text(progress), /2 checked.*1\/2 correct/s);
  await verifyLegacyUi();
  assert.deepEqual(await storage(), afterBothReviews);
  console.log('PASS: correct check explains result, final offer disappears across reload, copied checked hash retains feedback, and legacy record plus practice result are intact');

  // Deliberately resume only after the exact paused-record comparison above.
  await visit('session', 'One decision at a time.');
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

  // Change only the original check order/times to distinguish actual oldest-first
  // behavior from always showing the first authored item or using insertion order.
  const reversedEvidence = {
    [secondId]: { ...guidedChecks[secondId], checkedAt: Date.parse(beforeUtcMidnight) },
    [firstId]: { ...guidedChecks[firstId], checkedAt: Date.parse(beforeLocalMidnight) },
  };
  await resetTo({ ...afterPractice, guidedChecks: reversedEvidence });
  await expectOffer(reviewSecond);
  await resetTo({ ...afterPractice, guidedChecks: {
    ...reversedEvidence, [firstId]: { ...reversedEvidence[firstId], checkedAt: Date.parse(beforeUtcMidnight) },
  } });
  await expectOffer(reviewFirst);
  await reload();
  await expectOffer(reviewFirst);
  console.log('PASS: oldest timestamp beats authored order, and authored order breaks ties despite reversed stored key order and reload');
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