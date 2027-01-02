// Shared by the suites in tools/test: a browser on a real gateway, and the few
// ways the suites look at what an action did. Every wait here is on something the
// page or the gateway says, never on a length of time.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { settled, watch } = require('../verify/ready.js');

const BASE = process.argv.slice(2).find(a => /^https?:/.test(a)) || process.env.GW_URL;
if (!BASE) { console.error('give the gateway URL as the first argument, or set $GW_URL'); process.exit(2); }
// The gateway's container: gateway.sh names it after $TEST_SLOT.
const SLOT = process.env.TEST_SLOT ? '-' + process.env.TEST_SLOT : '', GATEWAY = 'machinehmi-test' + SLOT;
const PROJECT = process.env.MHD_PROJECT || 'Machine_HMI_Demo';
const VIEWS = path.join(__dirname, '..', '..', 'project', 'com.inductiveautomation.perspective', 'views', 'Machine');
const url = route => `${BASE}/data/perspective/client/${PROJECT}${route === '/' ? '' : route}`;
const web = r => `${BASE}/system/webdev/${PROJECT}/${r}`;
const json = async r => (await fetch(web(r))).json();
const state = () => json('admin?cmd=state');
// The test gateway's own route (tools/test/rig): the script library and the tags.
async function rig(body) {
  const r = await fetch(web('testrig'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!j.ok) throw new Error('testrig: ' + String(j.error).trim().split('\n').pop());
  return j;
}
const call = async (fn, ...args) => (await rig({ fn, args })).result;
const tags = async paths => (await rig({ read: paths })).values;
const tag = async p => (await tags([p]))[0];
const setTags = write => rig({ write });

// $WAIT_MS cuts every wait short, for runs that are meant to fail (gate/break.sh).
const CAP = +process.env.WAIT_MS || Infinity;
// True as soon as fn answers truthy (returned), or throws saying what never came.
async function until(what, fn, ms = 20000, every = 100) {
  let last;
  ms = Math.min(ms, CAP);
  for (const end = Date.now() + ms; ;) {
    try { last = await fn(); if (last) return last; } catch (e) { last = e.message; }
    if (Date.now() > end) throw new Error(`${what}: not within ${ms / 1000} s (last: ${JSON.stringify(last)})`);
    await new Promise(r => setTimeout(r, every));
  }
}
const tagIs = (p, want, ms) => until(`tag ${p} = ${want}`, async () => {
  const v = await tag(p); if (v !== want) throw new Error(`${p} is ${v}`); return true; }, ms);
// A tag that reads `want` and still does after the simulator has run twice more. A
// press the simulator overwrites on its next tick is not a press that worked.
async function tagHolds(p, want, ms) {
  await tagIs(p, want, ms);
  const n = await call('sim.ticks');
  await until('two more simulator ticks', async () => {
    const v = await tag(p);
    if (v !== want) throw new Error(`${p} went back to ${v}`);
    return await call('sim.ticks') >= n + 2;
  });
}
// Everything back to a running line, for the start of a test.
async function fresh() {
  await setTags({ 'Line/SimEnabled': true }); await call('api.reset'); await call('api.setSpeed', 1); await call('api.setGeometry', 'default');
  await rig({ unshelve: true, ackAll: true });
}
// The identity provider's own two pages: the user name, then the password. The account is the
// throwaway gateway's, made by gateway.sh and never printed.
async function idpLogin(page) {
  const env = Object.fromEntries(fs.readFileSync(path.join(__dirname, '.gateway' + SLOT, 'env'), 'utf8').trim().split('\n').map(l => l.split('=')));
  await page.locator('input[name=username]').fill(env.GATEWAY_ADMIN_USERNAME); await page.keyboard.press('Enter');
  await page.locator('input[name=password]').fill(env.GATEWAY_ADMIN_PASSWORD); await page.keyboard.press('Enter');
}
// Nothing in a popup scrolls or is cut off.
async function fits(locator) {
  const over = await locator.evaluate(root => [root, ...root.querySelectorAll('*')].filter(e => e.clientHeight && getComputedStyle(e).overflow !== 'visible'
    && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)).map(e => `${e.className || e.tagName} ${e.scrollWidth}x${e.scrollHeight} in ${e.clientWidth}x${e.clientHeight}`));
  if (over.length) throw new Error('the popup does not fit: ' + over.join('; '));
}
const stateIs = (what, fn, ms) => until(what, async () => fn(await state()), ms);

// A component by the names it has in the Designer: comp(page, 'Setup', 'Body/Left/Install/Body/R/Setup').
const cache = {};
function pathOf(view, names) {
  const v = cache[view] = cache[view] || JSON.parse(fs.readFileSync(path.join(VIEWS, view, 'view.json'), 'utf8'));
  let n = v.root, out = [];
  for (const name of names.split('/')) {
    const i = (n.children || []).findIndex(c => c.meta.name === name);
    if (i < 0) throw new Error(`${view} has no ${names} (at ${name})`);
    out.push(i); n = n.children[i];
  }
  return out.join(':');
}
// Pages sit under C.0, popups under P<id>.0.
const comp = (page, view, names, popup) =>
  page.locator(`[data-component-path="${popup ? 'P' + popup : 'C'}.0:${pathOf(view, names)}"]`);

const EDGE = process.env.EDITION === 'edge';
let held = null;
async function open(browser, route, size = [1366, 640]) {
  // Edge allows one Perspective session, and a closed browser holds it for a minute or
  // more. So on Edge one page is kept for the whole run and moved from route to route.
  let page = EDGE && held && !held.isClosed() ? held : null;
  if (!page) {
    page = await browser.newPage({ viewport: { width: size[0], height: size[1] } });
    if (EDGE) { held = page; page.close = async () => {}; }
  }
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.goto(url(route));
  if (EDGE) await until('the one Edge session', async () => {
    const free = await page.waitForSelector('[data-component]', { timeout: 6000 }).catch(() => null);
    if (!free) await page.reload();
    return free;
  }, 150000);
  await settled(page);
  return page;
}

// The gateway's process killed, as by a power cut, and started again. A page that was open is of no more use.
async function kill(page) {
  const docker = a => execFileSync('docker', [a, GATEWAY]); module.exports.expectError(/./);
  docker('kill'); await page.context().close(); drop(); docker('start');
  await until('the gateway back', async () => (await json('admin?cmd=version')).ok, 120000, 250);
}
// Every page with the header on it. What of a header's text does not fit: wider than its own box, or cut by a box round it.
const HEADERS = { '/': ['Cell3D', 'HeaderSlot/Header'], '/cad': ['CadModel', 'HeaderSlot/Header'], '/overview': ['Overview', 'TopBar'], '/manual': ['Manual', 'TopBar'], '/alarms': ['Alarms', 'TopBar'], '/setup': ['Setup', 'TopBar'] };
const headerCuts = header => header.evaluate(root => {
  const out = []; let texts = 0;
  for (const e of root.querySelectorAll('*')) {
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const range = document.createRange(); range.selectNodeContents(e); const t = range.getBoundingClientRect(); if (!t.width) continue;
    texts++; let why = e.clientWidth && e.scrollWidth > e.clientWidth ? `needs ${e.scrollWidth} px and has ${e.clientWidth}` : '';
    for (let p = e; p && !why && p !== root.parentElement; p = p.parentElement) { const b = p.getBoundingClientRect(); if (getComputedStyle(p).overflowX !== 'visible' && (t.right > b.right + 0.5 || t.left < b.left - 0.5)) why = `is ${t.width.toFixed(0)} px wide in a box of ${b.width.toFixed(0)}`; }
    if (!why && (t.right > innerWidth || t.left < 0)) why = 'runs off the page';
    if (why) out.push(`"${e.textContent}" ${why}`);
  }
  if (texts < 9) out.push(`only ${texts} texts found: a title, six tabs and the account were expected`);
  return out; });
// All headers at both sizes, as the page is now: signed out, or signed in.
async function headersFit(page, who) {
  const bad = [];
  for (const [width, height] of [[1366, 640], [1920, 1080]]) { await page.setViewportSize({ width, height });
    for (const [route, [view, names]] of Object.entries(HEADERS)) { await page.goto(url(route)); await settled(page); for (const cut of await headerCuts(comp(page, view, names))) bad.push(`${route} at ${width}x${height}, ${who}: ${cut}`); } }
  if (bad.length) throw new Error(bad.join('; '));
}
// Before a test takes the gateway away: no page is left open to lose it.
// The kept page is of no more use: a test crashed it.
const drop = () => { held = null; };
const leave = async () => { if (held && !held.isClosed()) await held.goto('about:blank'); };

// Runs the tests in order, or only those whose name holds $ONLY. One failure
// does not stop the rest; any failure is exit 1, and so is any error in the browser that
// the test did not say it would cause (expectError).
async function run(suite, tests, setup) {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
  const only = process.env.ONLY; let bad = 0, n = 0;
  const errors = watch(browser); module.exports.expectError = errors.expect;
  const ctx = setup ? await setup(browser) : {};
  if (CAP < Infinity) { const make = browser.newPage.bind(browser); browser.newPage = async o => { const p = await make(o); p.setDefaultTimeout(CAP); return p; }; }
  for (const [name, fn] of tests) {
    if (only && !name.includes(only)) continue;
    n++; const t0 = Date.now();
    try { await fn(browser, ctx); errors.check(); console.log(`ok    ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
    catch (e) {
      bad++; console.log(`FAIL  ${name}: ${e.message}`);
      try { errors.check(); } catch (x) { if (x.message !== e.message) console.log('      ' + x.message); }
      for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: path.join(out, `${suite}-${n}.png`) }).catch(() => {});
    }
    // Page by page: a page that closes ends its Perspective session, a context that is
    // dropped leaves it to time out, and Edge allows only one.
    for (const c of browser.contexts()) {
      for (const p of c.pages()) if (p !== held) await p.close().catch(() => {});
      if (!c.pages().includes(held)) await c.close().catch(() => {});
    }
  }
  if (held) { await held.goto('about:blank').catch(() => {}); }
  await browser.close();
  console.log(`${suite}: ${n - bad} of ${n} passed`);
  if (!n) { console.log(`${suite}: no test ran`); bad = 1; }
  process.exitCode = bad ? 1 : 0;
}
module.exports = { BASE, GATEWAY, PROJECT, url, web, json, state, rig, call, tags, tag, setTags, tagHolds, fresh, until, tagIs, stateIs, comp, pathOf, settled, open, run, idpLogin, fits, leave, drop, kill, headersFit };
