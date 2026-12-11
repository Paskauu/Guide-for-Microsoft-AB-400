import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';
import { practiceJourney } from './practice-review-journey.mjs';

// Run after npm run build. PILOT_DIST selects a pinned build for focused replay.
// Override CHROME_PATH outside the default Windows install.
const mode = process.argv[2] ?? 'smoke';
assert.ok(['smoke', 'contrast', 'baseline-contrast', 'progression', 'baseline-progression', 'check-control', 'example', 'baseline-example', 'practice'].includes(mode), `Unknown smoke case: ${mode}`);
const chromePath = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = await mkdtemp(join(process.env.TMPDIR || tmpdir(), 'ab400-pilot-'));
const base = '/Guide-for-Microsoft-AB-400/';
let server, chrome, ws;

async function waitFor(check, label) {
  for (let index = 0; index < 100; index++) {
    if (await check()) return;
    await delay(50);
  }
  assert.fail(`Timed out: ${label}`);
}

try {
  const outDir = resolve(process.env.PILOT_DIST ?? 'dist');
  console.log(`Smoke case ${mode}: ${outDir} at ${base}`);
  server = (await preview({ configFile: false, base, build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })).httpServer;
  const url = `http://127.0.0.1:${server.address().port}${base}`;
  chrome = spawn(chromePath, ['--headless', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--disable-background-networking', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let launchError, port;
  chrome.on('error', error => { launchError = error; });
  await waitFor(async () => {
    if (launchError) throw launchError;
    const address = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
    port = /^([1-9]\d*)\r?\n/.exec(address)?.[1];
    return port;
  }, 'Chrome debugging port');
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(5000) })).json();
  ws = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await once(ws, 'open', { signal: AbortSignal.timeout(5000) });
  const pending = new Map(), errors = [];
  let sequence = 0;
  ws.onmessage = ({ data }) => {
    const { id, result, error, method, params } = JSON.parse(data);
    pending.get(id)?.(result, error);
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(params.type)) errors.push(params.args.map(arg => arg.value ?? arg.description).join(' '));
  };
  function cdp(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      const timeout = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timed out: ${method}`));
      }, 5000);
      pending.set(id, (result, error) => {
        clearTimeout(timeout);
        pending.delete(id);
        if (error) reject(new Error(`${method}: ${error.message}`));
        else resolve(result);
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async function js(expression) {
    const { result, exceptionDetails } = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  const element = selector => `document.querySelector(${JSON.stringify(selector)})`;
  const text = selector => js(`${element(selector)}?.innerText.trim()`);
  async function targetPoint(selector) {
    const { result } = await cdp('Runtime.evaluate', { expression: element(selector) });
    assert.ok(result.objectId, `Missing click target: ${selector}`);
    await cdp('DOM.scrollIntoViewIfNeeded', { objectId: result.objectId });
    let point;
    await waitFor(async () => {
      point = await js(`(async () => {
        const target = ${element(selector)};
        const center = () => {
          const { x, y, width, height } = target.getBoundingClientRect();
          return { x: Math.floor(x + width / 2), y: Math.floor(y + height / 2) };
        };
        if (!target) return null;
        const before = center();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const { x, y } = center();
        return target === ${element(selector)} && x === before.x && y === before.y &&
          !target.closest(':disabled, [aria-disabled="true"]') &&
          target.contains(document.elementFromPoint(x, y)) ? { x, y } : null;
      })()`);
      return point;
    }, `stable, enabled hit target: ${selector}`);
    return point;
  }
  async function click(selector) {
    const point = await targetPoint(selector);
    for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { ...point, type, button: 'left', clickCount: 1 });
  }
  async function key(key, code, windowsVirtualKeyCode, text = '') {
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, text, unmodifiedText: text });
    await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
  }
  async function screenshot(name) {
    const output = process.env.PILOT_SCREENSHOTS;
    if (!output) return;
    await mkdir(output, { recursive: true });
    const { data } = await cdp('Page.captureScreenshot');
    await writeFile(join(output, `${name}.png`), Buffer.from(data, 'base64'));
  }
  async function viewport(width, height = 900) {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  }
  const at = hash => waitFor(() => js(`location.hash === ${JSON.stringify(`#${hash}`)}`), hash);
  const ready = () => waitFor(async () => (await text('.sync-indicator')) === 'Saved locally', 'local study loaded');
  async function reload() {
    const previous = await js('performance.timeOrigin');
    await cdp('Page.reload');
    await waitFor(async () => (await js('performance.timeOrigin')) !== previous, 'new document after reload');
    await ready();
  }

  await cdp('Runtime.enable');
  await cdp('Page.enable');
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await viewport(1440);
  await cdp('Page.navigate', { url });
  await ready();
  const start = 'main .button.primary';
  const before = '.pilot-toggle button:first-child';
  const after = '.pilot-toggle button:last-child';
  const record = () => js(`Array.from(document.querySelectorAll('.pilot-hero .pilot-record dd'), field => field.innerText.trim())`);
  const rule = 'lesson/M03.L01/update-rule';
  const practiceStep = 'lesson/M03.L01/guided-practice';
  const ruleTitle = 'Send only the fields you want to change';
  const officialUpdate = 'https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/update-delete-table-rows';
  const themeButton = 'button[aria-label="Toggle light and dark theme"]';
  async function theme(wanted) {
    if (await js('document.documentElement.dataset.theme') !== wanted) await click(themeButton);
    await waitFor(() => js(`document.documentElement.dataset.theme === '${wanted}'`), `${wanted} theme`);
  }

  const defaultLesson = 'lesson/M03.L01';
  async function visit(hash, heading) {
    await cdp('Page.navigate', { url: `${url}#${hash}` });
    await at(hash);
    await waitFor(async () => (await text('main h1'))?.startsWith(heading), heading);
  }

  async function ctaContrast(label) {
    await waitFor(async () => (await text(start)) === label, `${label} CTA`);
    const samples = [];
    for (const hover of [false, true]) {
      await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...(hover ? await targetPoint(start) : { x: 1, y: 1 }) });
      await waitFor(() => js(`(() => {
        const target = ${element(start)};
        return target.matches(':hover') === ${hover} && target.getAnimations().every(animation => animation.playState !== 'running');
      })()`), `${label} settled hover=${hover}`);
      const colors = await js(`(() => { const style = getComputedStyle(${element(start)}); return { ink: style.color, surface: style.backgroundColor, filter: style.filter }; })()`);
      const brightness = /^brightness\(([\d.]+)\)$/.exec(colors.filter);
      assert.ok(colors.filter === 'none' || brightness, `Unexpected CTA filter: ${colors.filter}`);
      const luminance = color => {
        const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
        assert.ok(rgb, `Expected opaque CTA color: ${color}`);
        return rgb.slice(1).map(channel => {
          const value = Math.min(255, Number(channel) * Number(brightness?.[1] ?? 1)) / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        }).reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
      };
      const ink = luminance(colors.ink), surface = luminance(colors.surface);
      const ratio = (Math.max(ink, surface) + 0.05) / (Math.min(ink, surface) + 0.05);
      const color = await js('document.documentElement.dataset.theme');
      console.log(`CTA ${color} ${label} hover=${hover}: ${ratio.toFixed(3)}:1`, colors);
      if (hover) await screenshot(`${label.toLowerCase().replaceAll(' ', '-')}-${color}-hover`);
      samples.push([`${color} ${label} hover=${hover}`, ratio]);
    }
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
    return samples;
  }

  function assertContrast(samples) {
    assert.deepEqual(samples.filter(([, ratio]) => ratio < 4.5), [], 'CTA text contrast must be at least 4.5:1');
  }

  async function checkContrast(baseline) {
    const samples = await ctaContrast(baseline ? 'Begin your first lesson' : 'Start lesson');
    if (!baseline) {
      await theme('dark');
      samples.push(...await ctaContrast('Start lesson'));
      await click(start);
      await waitFor(async () => (await text('main h1')) === 'See what Maya changes', 'Start from Study');
      await click(start);
      await waitFor(async () => (await text('main h1')) === ruleTitle, 'next guided step');
      await click('.pilot-actions button');
      await waitFor(async () => (await text('.pilot-actions button')) === 'Place saved', 'seed Continue through Save my place');
      await visit('home', 'Update one');
      await reload();
      samples.push(...await ctaContrast('Continue lesson'));
      await theme('light');
      samples.push(...await ctaContrast('Continue lesson'));
    }
    assertContrast(samples);
    console.log(`PASS: ${baseline ? 'baseline home CTA' : 'Start and Continue in both themes'} contrast`);
  }

  async function storedStudied() {
    const { result, exceptionDetails } = await cdp('Runtime.evaluate', {
      expression: `new Promise((resolve, reject) => {
        const db = indexedDB.open('guide-for-microsoft-ab-400:study:v1', 1);
        db.onerror = () => reject(db.error);
        db.onsuccess = () => {
          const tx = db.result.transaction('study', 'readonly');
          const record = tx.objectStore('study').get('progress');
          tx.oncomplete = () => { db.result.close(); resolve(record.result?.studiedLessonIds.includes('M03.L01') ?? false); };
          tx.onabort = () => reject(tx.error);
        };
      })`, awaitPromise: true, returnByValue: true,
    });
    assert.equal(exceptionDetails, undefined);
    return result.value;
  }

  async function checkProgression(baseline) {
    await visit(defaultLesson, baseline ? 'HTTP requests and JSON payloads' : 'See what Maya changes');
    const exercise = baseline ? '.toc-exercise' : 'main a[href="#exercise"]';
    const mark = baseline ? '.lesson-finish .primary' : '.pilot-actions button:not([aria-disabled])';
    assert.equal(await storedStudied(), false, 'opening the default lesson must not mark it studied');
    if (!baseline) {
      await click(start);
      await at(rule);
      await waitFor(async () => (await text('main h1')) === ruleTitle, 'default guided path reaches the rule');
      const controls = { exercise: await text(exercise) ?? null, mark: await text(mark) ?? null };
      console.log('Default guided progression controls:', controls);
      await click('.pilot-actions a[href="#lesson/M03.L02"]');
      await at('lesson/M03.L02');
      await waitFor(() => js('document.activeElement.id === "see-the-queue"'), 'Next opens the guided example before marking studied');
      assert.equal(await storedStudied(), false, 'Next does not mark M03.L01 studied');
      console.log('PASS: Skip practice reaches M03.L02 without marking M03.L01');
      assert.deepEqual(controls, { exercise: 'Try the JSON exercise', mark: 'Mark lesson studied' }, 'default progression must surface both legacy actions');
      await visit(rule, ruleTitle);
    }
    assert.equal(await text(exercise), 'Try the JSON exercise');
    await click(exercise);
    await at('exercise');
    await waitFor(() => js('!!document.querySelector("main .exercise textarea")'), 'existing JSON exercise editor');
    assert.equal(await storedStudied(), false, 'visiting the exercise does not mark M03.L01 studied');
    await visit(baseline ? defaultLesson : rule, baseline ? 'HTTP requests and JSON payloads' : ruleTitle);
    assert.equal(await text(mark), 'Mark lesson studied');
    await click(mark);
    await waitFor(async () => (await text(mark)) === 'Studied · undo', 'explicit studied action');
    await reload();
    assert.equal(await text(mark), 'Studied · undo');
    assert.equal(await storedStudied(), true, 'explicit mark persisted');
    await click(mark);
    await waitFor(async () => (await text(mark)) === 'Mark lesson studied', 'undo studied action');
    assert.equal(await storedStudied(), false, 'explicit undo persisted');
    console.log(`PASS: ${baseline ? 'baseline lesson' : 'guided progression'} reaches the JSON exercise and explicitly marks/undoes studied`);
  }

  async function checkLessonCheck() {
    await visit(rule, ruleTitle);
    await click('.pilot-reference-links a[href$="/lesson-check-title"]');
    await at(`${defaultLesson}/lesson-check-title`);
    await waitFor(async () => (await text('.lesson-check-panel .primary')) === 'Start lesson check', 'existing lesson check link');
    await click('.lesson-check-panel .primary');
    await at('session');
    await waitFor(() => js('!!document.querySelector("input[name=answer]")'), 'lesson assessment choices');
    console.log('PASS: nearby guided lesson-check handoff');
  }

  async function checkExamples(baseline) {
    await visit(`${defaultLesson}/json-types`, 'HTTP requests and JSON payloads');
    const create = await text('#json-types pre');
    assert.equal(create, '{\n  "ab_name": "PR-1042",\n  "ab_total": 840.00,\n  "ab_urgent": false,\n  "ab_justification": null\n}');
    const note = await text('#request-envelope .prose p:nth-child(2)');
    assert.equal(note, 'Next in the case. M01 used an earlier version of PR-1042: two monitors at 250 plus two cables at 20, total 540. M03–M04 use a revised teaching input with no cables and two monitors at 420, total 840 in USD. The reference stays PR-1042; changed lines and prices explain the amount. We replay creation on paper to study the API, rather than sending a second live create for an existing request. Formatting, transport and approval do not silently turn 540 into 840.');
    const row = (await text('#response-meaning pre')).match(/ab_purchaserequests\([^)]+\)/)?.[0];
    assert.equal(row, 'ab_purchaserequests(11111111-1111-1111-1111-111111111111)');
    console.log('Published create:', create, '\nPublished row:', row, '\nPublished version note:', note);
    if (!baseline) {
      await visit(`${defaultLesson}/see-the-change`, 'See what Maya changes');
      await checkComparison();
      assert.doesNotMatch(await text('main'), /\bPATCH\b|204 No Content|\bab_name\b/);
      const setup = await text('.pilot-copy');
      await click(start);
      await at(rule);
      await waitFor(async () => (await text('main h1')) === ruleTitle, 'update rule');
      await click('main summary');
      const disclosure = await text('main details');
      const wire = await text('main details pre');
      assert.match(wire.split('\n')[0], /^PATCH \/api\/data\/v9\.2\//);
      assert.equal(wire.split('\n')[0].split('/').at(-1), row);
      assert.deepEqual(JSON.parse(wire.split('\n\n')[1]), { ab_name: 'Office equipment' });
      console.log('Guided worked example:', setup, '\nGuided request disclosure:', disclosure);
      assert.match(setup, /separately prepared update exercise.*PR-1042/s);
      assert.match(disclosure, /creation example.*ab_name.*PR-1042.*update exercise.*Office equipmnt.*reference.*row ID.*no other field/s);
    }
    console.log(`PASS: ${baseline ? 'baseline published create and version note' : 'published create and separate guided update state'}`);
  }

  async function checkComparison() {
    const table = '.worked-comparison table';
    const stack = '.worked-stack';
    const visible = selector => js(`!!document.querySelector(${JSON.stringify(selector)})?.getClientRects().length`);
    const rows = [['Title', 'Office equipmnt', 'Office equipment'], ['Amount', '$840', '$840'], ['Approval', 'Pending', 'Pending']];
    assert.ok(await visible(table));
    assert.equal(await visible(stack), false);
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('${table} thead th'), cell => cell.textContent)`), ['Field', 'Before', 'After']);
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('${table} tbody tr'), row => Array.from(row.cells, cell => cell.firstChild.textContent))`), rows);
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('${table} .worked-change-label'), tag => [tag.closest('tr').cells[0].textContent, tag.textContent])`), [['Title', 'Changed']]);
    await viewport(390, 844);
    assert.equal(await visible(table), false);
    assert.ok(await visible(stack));
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('${stack} section'), section => [section.querySelector('h2').textContent, ...Array.from(section.querySelectorAll('dl > div'), row => [row.firstChild.textContent, row.lastChild.firstChild.textContent])])`), [
      ['Before', ...rows.map(([field, before]) => [field, before])], ['After', ...rows.map(([field, , after]) => [field, after])],
    ]);
    assert.equal(await js(`document.querySelector('${stack} .pilot-change').closest('div').firstChild.textContent`), 'Title');
    await screenshot('example-390-light');
    await viewport(1440);
  }

  if (mode === 'practice') await practiceJourney({ cdp, js, text, click, key, visit, at, waitFor, reload, viewport, screenshot });
  else if (mode === 'smoke') await smoke();
  else if (mode.endsWith('contrast')) await checkContrast(mode.startsWith('baseline-'));
  else if (mode.endsWith('progression')) await checkProgression(mode.startsWith('baseline-'));
  else if (mode === 'check-control') await checkLessonCheck();
  else await checkExamples(mode.startsWith('baseline-'));
  assert.deepEqual(errors, []);

  async function smoke() {
    assert.match(await text(start), /^Start lesson\b/, 'Fresh Study must offer a Start action');
    assert.equal(await js(`document.querySelectorAll(${JSON.stringify(start)}).length`), 1);
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('main ol li a'), a => a.innerText.replace(/^[0-9]+/, '').trim())`), ['See the change', 'Learn the update rule', 'Practice the update', 'Next: Dataverse Web API operations and metadata']);
    assert.doesNotMatch(await text('main'), /lessons studied|finished attempts/i);
    assert.ok(await js(`(() => {
      const lead = document.querySelector('.pilot-lead');
      const luminance = color => color.match(/[0-9]+/g).slice(0, 3).map(channel => {
        const value = Number(channel) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
      const ink = luminance(getComputedStyle(lead).color);
      const surface = luminance(getComputedStyle(lead.closest('.pilot-hero')).backgroundColor);
      return (Math.max(ink, surface) + 0.05) / (Math.min(ink, surface) + 0.05) >= 4.5;
    })()`), 'Study lead contrast must be at least 4.5:1');
    assertContrast(await ctaContrast('Start lesson'));
    await screenshot('study-start-1440-light');
    assert.deepEqual(await record(), ['Office equipmnt', '$840', 'Pending']);
    await key('Tab', 'Tab', 9);
    assert.equal(await js('document.activeElement.textContent.trim()'), 'Skip to content');
    await key('Enter', 'Enter', 13, '\r');
    await key('Tab', 'Tab', 9);
    assert.equal(await js(`document.activeElement.matches(${JSON.stringify(start)}) && document.activeElement.matches(':focus-visible')`), true);
    await key('Enter', 'Enter', 13, '\r');
    await at('lesson/M03.L01/see-the-change');
    await waitFor(async () => (await text('main h1')) === 'See what Maya changes', 'worked example');
    await waitFor(() => js('document.activeElement.id === "see-the-change"'), 'worked-example heading focus');
    assert.match(await text('.pilot-steps'), /Step 1 of 3/);
    assert.match(await text('main [aria-current="step"]'), /See the change/);
    assert.doesNotMatch(await text('main'), /\bPATCH\b|204 No Content/);
    console.log('PASS: Study entry, roadmap, keyboard Start into M03.L01');

    await checkComparison();
    await visit('home', 'Update one');
    await click(after);
    assert.deepEqual(await record(), ['Office equipment\nChanged', '$840', 'Pending']);
    assert.match(await text('.pilot-record [role="status"]'), /After the update · Title changed/);
    await click(before);
    assert.deepEqual(await record(), ['Office equipmnt', '$840', 'Pending']);
    await key('Tab', 'Tab', 9);
    assert.ok(await js(`document.activeElement.matches(${JSON.stringify(after)}) && document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineWidth !== '0px'`));
    await key('Enter', 'Enter', 13, '\r');
    assert.deepEqual(await record(), ['Office equipment\nChanged', '$840', 'Pending']);
    assert.equal(await js(`${element(after)}.getAttribute('aria-pressed')`), 'true');
    await visit(`${defaultLesson}/see-the-change`, 'See what Maya changes');
    await screenshot('example-1440-light');

    await click(start);
    await at(rule);
    await waitFor(() => js('document.activeElement.id === "update-rule"'), 'rule heading focus');
    assert.match(await text('.pilot-steps'), /Step 2 of 3/);
    assert.match(await text('main [aria-current="step"]'), /Learn the update rule/);
    assert.match(await text('main'), /leave out keeps its stored value.*PATCH.*204 No Content.*no body.*does not mean a manager approved/s);
    assert.equal(await js('document.querySelector("main details").open'), false);
    await click('main summary');
    assert.equal(await js('document.querySelector("main details").open'), true);
    const wire = await text('main details pre');
    assert.match(wire, /^PATCH \/api\/data\/v9\.2\/ab_purchaserequests\(11111111-1111-1111-1111-111111111111\)\nIf-Match: \*\nContent-Type: application\/json\n\n/);
    assert.deepEqual(JSON.parse(wire.split('\n\n')[1]), { ab_name: 'Office equipment' });
    assert.match(await text('main details'), /sending null, which can clear an optional field.*creating a missing row.*does not check a specific version/s);
    assert.equal(await js('document.querySelector("main details a").href'), officialUpdate);
    console.log('PASS: PR-1042 pointer and Enter comparison, rule and official technical depth');

    await click('.pilot-actions button');
    await waitFor(async () => (await text('.pilot-actions button')) === 'Place saved', 'saved rule');
    await click('.pilot-reference-links li:first-child a');
    await at('lesson/M03.L01/request-envelope');
    await waitFor(() => js('!!document.querySelector("#request-envelope")'), 'technical reference');
    await waitFor(() => js('document.activeElement.matches("#request-envelope > h2")'), 'reference heading focus');
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('main .lesson-section'), section => section.id)`), ['request-envelope', 'json-types', 'response-meaning', 'trace-checkpoint']);
    const microsoftBase = 'https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/';
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('main .lesson-sources a'), link => link.href)`), [
      microsoftBase + 'compose-http-requests-handle-errors', microsoftBase + 'create-table-row', officialUpdate, microsoftBase + 'query/overview',
    ]);
    await cdp('Page.navigate', { url: `${url}#lesson/M03.L01/response-meaning` });
    await at('lesson/M03.L01/response-meaning');
    await waitFor(() => js('document.querySelector("#response-meaning").getBoundingClientRect().top >= document.querySelector(".topbar").getBoundingClientRect().bottom && document.querySelector("#response-meaning").getBoundingClientRect().top < 140'), 'old hash reaches exact subsection');
    await cdp('Page.navigate', { url: `${url}#home` });
    await at('home');
    await reload();
    await waitFor(async () => (await text(start)) === 'Continue lesson', 'Continue after reload');
    assertContrast(await ctaContrast('Continue lesson'));
    await click(start);
    await at(rule);
    await waitFor(async () => (await text('main h1')) === ruleTitle, 'resumed rule after reload');
    assert.equal(await text('.pilot-actions button'), 'Place saved');
    console.log('PASS: legacy hashes and all four sources; visits and reload preserve the saved guided section');

    await click(start);
    await at(practiceStep);
    await waitFor(() => js('document.activeElement.id === "guided-practice"'), 'practice heading focus');
    await click(start);
    await at('lesson/M03.L02');
    await waitFor(() => js('document.activeElement.id === "see-the-queue"'), 'real next lesson opens its guided example');
    await click('button[aria-label="Search the curriculum"]');
    await waitFor(() => js('document.activeElement.matches(".search-field input")'), 'search field focus');
    await cdp('Input.insertText', { text: 'known negative answer' });
    await waitFor(async () => (await text('.search-results h3')) === 'Read objects, arrays and values in JSON', 'legacy section search result');
    await click('.search-results button');
    await at('lesson/M03.L01/json-types');
    await waitFor(async () => (await text('#json-types h2')) === 'Read objects, arrays and values in JSON', 'exact search target');

    for (const width of [320, 1440]) {
      await viewport(width);
      for (const color of ['light', 'dark']) {
        await theme(color);
        for (const [route, name, title] of [
          ['home', 'study', 'Update one'],
          ['lesson/M03.L01/see-the-change', 'example', 'See what Maya changes'],
          [practiceStep, 'practice', 'Practice the update'],
          [rule, 'rule', ruleTitle],
        ]) {
          await cdp('Page.navigate', { url: `${url}#${route}` });
          await waitFor(async () => (await text('main h1'))?.startsWith(title), `${name} at ${width}`);
          assert.equal(await js('innerWidth'), width);
          assert.ok(await js('document.documentElement.scrollWidth === document.documentElement.clientWidth'), `${name}, ${width}px ${color}: horizontal overflow`);
          await screenshot(`${name}-${width}-${color}`);
        }
      }
    }
    await viewport(320);
    await click('button[aria-label="Open navigation"]');
    await waitFor(() => js('document.activeElement.matches(".mobile-close")'), 'mobile menu focus');
    await key('/', 'Slash', 191, '/');
    assert.deepEqual(await js(`Array.from(document.querySelectorAll('[role="dialog"]'), dialog => dialog.getAttribute('aria-label'))`), ['Study navigation']);
    await key('Escape', 'Escape', 27);
    assert.equal(await js('document.activeElement.getAttribute("aria-label")'), 'Open navigation');
    await reload();
    assert.equal(await js('document.documentElement.dataset.theme'), 'dark');
    console.log('PASS: real next lesson, exact search result, light/dark layout at 320 and 1440, no search over mobile dialog');

    await viewport(1440);
    await click('.pilot-reference-links li:last-child a');
    await at('lesson/M03.L01/lesson-check-title');
    await waitFor(async () => (await text('.lesson-check-panel .primary')) === 'Start lesson check', 'existing lesson check link');
    await click('.lesson-check-panel .primary');
    await at('session');
    await waitFor(() => js('!!document.querySelector("input[name=answer]")'), 'lesson assessment choices');
    await click('label:has(input[name="answer"])');
    await click('.check-answer');
    await waitFor(() => js('!!document.querySelector(".question-feedback .review-link")'), 'existing assessment feedback link');
    await click('.question-feedback .review-link');
    await waitFor(() => js(`location.hash.startsWith('#lesson/M03.L01/') && !!document.getElementById(location.hash.split('/').at(-1))`), 'existing assessment feedback target');
    await click('nav[aria-label="Main navigation"] .nav-link:last-child');
    await at('progress');
    await waitFor(() => js('!!document.querySelector(".stats-row")'), 'progress stats');
    assert.match(await text('main'), /Lessons studied.*Finished assessments.*Attempt history/s);
    await click('nav[aria-label="Main navigation"] .nav-link:first-child');
    await at('home');
    await waitFor(() => js(`${element(start)}?.hash === '#${rule}'`), 'saved rule after assessment feedback');
    console.log('PASS: existing lesson-check session and feedback target; progress stats/history remain separate');
    await checkProgression(false);
    await checkExamples(false);
  }
} finally {
  ws?.close();
  server?.closeAllConnections();
  server?.close();
  if (chrome?.pid && chrome.exitCode === null) {
    const closed = once(chrome, 'close', { signal: AbortSignal.timeout(5000) });
    chrome.kill();
    await closed;
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
}
