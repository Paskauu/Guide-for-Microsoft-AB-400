import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';

// Run after npm run build. Override CHROME_PATH outside the default Windows install.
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
  server = (await preview({ configFile: false, base, preview: { host: '127.0.0.1', port: 0 } })).httpServer;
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
    const { result, exceptionDetails } = await cdp('Runtime.evaluate', { expression, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  const element = selector => `document.querySelector(${JSON.stringify(selector)})`;
  const text = selector => js(`${element(selector)}?.innerText.trim()`);
  async function click(selector) {
    const { result } = await cdp('Runtime.evaluate', { expression: element(selector) });
    assert.ok(result.objectId, `Missing click target: ${selector}`);
    await cdp('DOM.scrollIntoViewIfNeeded', { objectId: result.objectId });
    const point = await js(`(() => { const { x, y, width, height } = ${element(selector)}.getBoundingClientRect(); return { x: x+width/2, y: y+height/2 }; })()`);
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
  async function viewport(width) {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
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
  assert.match(await text(start), /^Start lesson\b/, 'Fresh Study must offer a Start action');
  assert.equal(await js(`document.querySelectorAll(${JSON.stringify(start)}).length`), 1);
  assert.deepEqual(await js(`Array.from(document.querySelectorAll('main ol li a'), a => a.innerText.replace(/^[0-9]+/, '').trim())`), ['See the change', 'Learn the update rule', 'Next: Dataverse Web API operations and metadata']);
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
  await screenshot('study-start-1440-light');
  await key('Tab', 'Tab', 9);
  assert.equal(await js('document.activeElement.textContent.trim()'), 'Skip to content');
  await key('Enter', 'Enter', 13, '\r');
  await key('Tab', 'Tab', 9);
  assert.equal(await js(`document.activeElement.matches(${JSON.stringify(start)}) && document.activeElement.matches(':focus-visible')`), true);
  await key('Enter', 'Enter', 13, '\r');
  await at('lesson/M03.L01/see-the-change');
  await waitFor(async () => (await text('main h1')) === 'See what Maya changes', 'worked example');
  await waitFor(() => js('document.activeElement.id === "see-the-change"'), 'worked-example heading focus');
  assert.match(await text('.pilot-steps'), /Step 1 of 2/);
  assert.match(await text('main [aria-current="step"]'), /See the change/);
  assert.doesNotMatch(await text('main'), /\bPATCH\b|204 No Content/);
  console.log('PASS: Study entry, roadmap, keyboard Start into M03.L01');

  const before = '.pilot-toggle button:first-child';
  const after = '.pilot-toggle button:last-child';
  const record = () => js(`Array.from(document.querySelectorAll('.pilot-record dd'), field => field.innerText.trim())`);
  assert.deepEqual(await record(), ['Office equipmnt', '$840', 'Pending']);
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
  await screenshot('example-1440-light');

  const rule = 'lesson/M03.L01/update-rule';
  const ruleTitle = 'Send only the fields you want to change';
  await click(start);
  await at(rule);
  await waitFor(() => js('document.activeElement.id === "update-rule"'), 'rule heading focus');
  assert.match(await text('.pilot-steps'), /Step 2 of 2/);
  assert.match(await text('main [aria-current="step"]'), /Learn the update rule/);
  assert.match(await text('main'), /leave out keeps its stored value.*PATCH.*204 No Content.*no body.*does not mean a manager approved/s);
  assert.equal(await js('document.querySelector("main details").open'), false);
  await click('main summary');
  assert.equal(await js('document.querySelector("main details").open'), true);
  const wire = await text('main details pre');
  assert.match(wire, /^PATCH \/api\/data\/v9\.2\/ab_purchaserequests\(11111111-1111-1111-1111-111111111111\)\nIf-Match: \*\nContent-Type: application\/json\n\n/);
  assert.deepEqual(JSON.parse(wire.split('\n\n')[1]), { ab_name: 'Office equipment' });
  assert.match(await text('main details'), /sending null, which can clear an optional field.*creating a missing row.*does not check a specific version/s);
  const officialUpdate = 'https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/update-delete-table-rows';
  assert.equal(await js('document.querySelector("main details a").href'), officialUpdate);
  console.log('PASS: PR-1042 pointer and Enter comparison, rule and official technical depth');

  await click('.pilot-actions button');
  await waitFor(async () => (await text('.pilot-actions button')) === 'Place saved', 'saved rule');
  await click('.pilot-reference-links li:first-child a');
  await at('lesson/M03.L01/request-envelope');
  await waitFor(() => js('!!document.querySelector("#request-envelope")'), 'technical reference');
  await waitFor(() => js('document.activeElement.id === "request-envelope"'), 'reference section focus');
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
  await click(start);
  await at(rule);
  await waitFor(async () => (await text('main h1')) === ruleTitle, 'resumed rule after reload');
  assert.equal(await text('.pilot-actions button'), 'Place saved');
  console.log('PASS: legacy hashes and all four sources; visits and reload preserve the saved guided section');

  await click(start);
  await at('lesson/M03.L02');
  await waitFor(async () => (await text('main h1')) === 'Dataverse Web API operations and metadata', 'real next lesson');
  await click('button[aria-label="Search the curriculum"]');
  await waitFor(() => js('document.activeElement.matches(".search-field input")'), 'search field focus');
  await cdp('Input.insertText', { text: 'known negative answer' });
  await waitFor(async () => (await text('.search-results h3')) === 'Read objects, arrays and values in JSON', 'legacy section search result');
  await click('.search-results button');
  await at('lesson/M03.L01/json-types');
  await waitFor(async () => (await text('#json-types h2')) === 'Read objects, arrays and values in JSON', 'exact search target');

  const themeButton = 'button[aria-label="Toggle light and dark theme"]';
  async function theme(wanted) {
    if (await js('document.documentElement.dataset.theme') !== wanted) await click(themeButton);
    await waitFor(() => js(`document.documentElement.dataset.theme === '${wanted}'`), `${wanted} theme`);
  }
  for (const width of [320, 1440]) {
    await viewport(width);
    for (const color of ['light', 'dark']) {
      await theme(color);
      for (const [route, name, title] of [
        ['home', 'study', 'Update one'],
        ['lesson/M03.L01/see-the-change', 'example', 'See what Maya changes'],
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
  await click('.nav-link:first-child');
  await at('home');
  await waitFor(() => js(`${element(start)}?.hash === '#${rule}'`), 'saved rule after assessment feedback');
  console.log('PASS: existing lesson-check session and feedback target; progress stats/history remain separate');
  assert.deepEqual(errors, []);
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
