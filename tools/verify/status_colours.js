// The status colours are locked: running, fault, warning and the rest must reach
// the screen as the exact values recorded in status_colours.json, whatever is
// done to the lighting, the materials or the layout around them.
//
// "The hex in the source did not change" is not the check. Tone mapping, an
// opacity, a filter or a light-theme override all leave the source alone and
// change what is seen, so this reads pixels as well as computed styles:
//
//   Overview   every colour binding in the view is the recorded one; the --md-*
//              variables they name resolve to the recorded value in all six
//              themes; and the middle pixel of every lamp is the colour the
//              recorded binding gives for the state the gateway reports, with
//              the line as it is and again with three faults injected from the
//              Setup page (cleared and acknowledged afterwards). No lamp or zone STOP / START
//              button is smaller than recorded, and all eight zones are in view.
//   3D cell    the page's own badge, lamps, layer bars and reach value, by pixel
//              and computed, running, stopped, faulted and with stale data, in
//              all six themes; the photo-eye beams by pixel, clear and blocked,
//              and the ring round the robot's base, running, stopped and in fault,
//              in SD and in HD.
//   CAD        the alarm panel's reds and amber, computed; the red put on a part
//              in alarm, by pixel.
//
//   node tools/verify/status_colours.js <gateway-url>
//   MHD_PROJECT=<project> node tools/verify/status_colours.js <url> --record
//
// --record rewrites the reference from the project named. Only do that from a
// released version whose colours are the ones wanted. The faults go to the
// gateway named, and every standing alarm of the demo is acknowledged: point this at a test gateway, not one somebody is presenting on.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { watch, acknowledgeAll } = require('./ready.js');

const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const RECORD = process.argv.includes('--record');
// --part=overview|hud|scene|hd checks one part alone, so the four can run side by side.
const PART = (process.argv.find(a => a.startsWith('--part=')) || '').slice(7);
if (RECORD && PART) { console.error('--record records everything; drop --part'); process.exit(2); }
if (PART && !['overview', 'hud', 'scene', 'hd'].includes(PART)) { console.error('unknown part ' + PART); process.exit(2); }
const BASE = args[0] || process.env.GW_URL;
if (!BASE) { console.error('give the gateway URL as the first argument, or set $GW_URL'); process.exit(2); }
const PROJECT = process.env.MHD_PROJECT || 'Machine_HMI_Demo';
const VIEW = process.env.OVERVIEW_JSON || path.join(__dirname, '..', '..', 'project',
  'com.inductiveautomation.perspective', 'views', 'Machine', 'Overview', 'view.json');
const REF = path.join(__dirname, 'status_colours.json');
const THEMES = ['dark', 'dark-cool', 'dark-warm', 'light', 'light-cool', 'light-warm'];
const SIZES = [[1366, 640], [1920, 1080]];
const DOC = r => `${BASE}/system/webdev/${PROJECT}/${r}`;

// name path -> the data-component-path suffix, and every colour binding by name
const byName = {}, bindings = {}, LAMPS = [];
(function walk(n, names, idx) {
  const key = names.join('/');
  byName[key] = idx.join(':');
  for (const [prop, b] of Object.entries(n.propConfig || {})) {
    if (/color/i.test(prop)) bindings[key + ' ' + prop] = JSON.stringify(b.binding);
  }
  if (((n.props || {}).style || {}).borderRadius === '50%' && bindings[key + ' props.style.backgroundColor']) LAMPS.push(key);
  (n.children || []).forEach((c, i) => walk(c, names.concat(c.meta.name), idx.concat(i)));
})(JSON.parse(fs.readFileSync(VIEW, 'utf8')).root, [], [0]);
const VARS = [...new Set(Object.values(bindings).join(' ').match(/--md-[a-z0-9-]+/g))].sort();
const TAG = {   // where ?cmd=state carries the tag a lamp is bound to
  'Robot/Healthy': s => !s.robot.fault, 'Faults/WrapperFilmFeed': s => s.faults.WrapperFilmFeed,
  'Safety/EStopOK': s => s.safety.estop, 'Safety/GuardsClosed': s => s.safety.guards,
  'Safety/AirPressureOK': s => s.safety.air, 'Safety/InterfacesOK': s => s.safety.interfaces,
  'Conveyor/C1_Run': s => s.conv.c1, 'Conveyor/C2_Run': s => s.conv.c2, 'Conveyor/C3_Run': s => s.conv.c3,
  'Conveyor/PE_Infeed': s => s.conv.pe.infeed, 'Conveyor/PE_Carton': s => s.conv.pe.carton,
  'Conveyor/PE_Length1': s => s.conv.pe.len1, 'Conveyor/PE_Length2': s => s.conv.pe.len2,
  'Conveyor/PE_InPos1': s => s.conv.pe.inpos1, 'Conveyor/PE_InPos2': s => s.conv.pe.inpos2,
  'Conveyor/PE_Clear': s => s.conv.pe.clear, 'Conveyor/ScanOK': s => s.conv.scanOK,
};
for (let z = 0; z < 8; z++) {
  TAG[`Zones/Z${z + 1}/Fault`] = s => s.zones[z].fault;
  TAG[`Zones/Z${z + 1}/Running`] = s => s.zones[z].running;
}
// The --md-* variable a lamp's binding picks for a state: if() and coalesce()
// are all these expressions use.
function pick(binding, state) {
  const js = JSON.parse(binding).config.expression.replace(/\{\[MachineDemo\]([^}]+)\}/g, (_, t) => {
    if (!TAG[t]) throw new Error('no state for tag ' + t);
    return JSON.stringify(!!TAG[t](state));
  }).replace(/\bif\(/g, 'iff(');
  return /--md-[a-z0-9-]+/.exec(new Function('iff', 'coalesce', 'return ' + js)((c, a, b) => c ? a : b, (a, b) => a == null ? b : a))[0];
}
const BUTTONS = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(z => [`CardZ${z}/Btns/Stop`, `CardZ${z}/Btns/Start`]);
const pathOf = end => byName[Object.keys(byName).find(k => k.endsWith('/' + end))];

const HEX = `(s => { const c = /srgb\\s+([-\\d.eE]+)\\s+([-\\d.eE]+)\\s+([-\\d.eE]+)/.exec(s);
  const v = c ? [c[1], c[2], c[3]].map(x => Math.round(x * 255)) : (s.match(/[\\d.]+/g) || []).slice(0, 3).map(Number);
  return '#' + v.map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); })`;

// Screenshot pixels, read back through a canvas so nothing extra is needed.
async function pixels(page, reader, arg) {
  const png = (await page.screenshot()).toString('base64');
  const tool = await page.context().browser().newPage();
  const out = await tool.evaluate(async ([b64, src, a]) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
    const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    return eval(src)(g.getImageData(0, 0, c.width, c.height), a);
  }, [png, reader, arg]);
  await tool.close();
  return out;
}
const hexAt = `((im, pts) => pts.map(([x, y]) => { const o = (Math.round(y) * im.width + Math.round(x)) * 4;
  return '#' + [0, 1, 2].map(k => im.data[o + k].toString(16).padStart(2, '0')).join(''); }))`;
const countHex = `((im, want) => { const w = [1, 3, 5].map(k => parseInt(want.substr(k, 2), 16)); let n = 0;
  for (let o = 0; o < im.data.length; o += 4) if (im.data[o] === w[0] && im.data[o + 1] === w[1] && im.data[o + 2] === w[2]) n++;
  return n; })`;

// Wait for a condition, not a length of time. False if it never came.
async function until(fn, ms = 20000, every = 250) {
  for (const end = Date.now() + ms; ;) {
    if (await fn()) return true;
    if (Date.now() > end) return false;
    await new Promise(r => setTimeout(r, every));
  }
}
const gatewayState = async () => (await fetch(DOC('admin?cmd=state'))).json();

const got = { bindings, vars: {}, size: {}, hud: {}, beam: {}, ring: {}, cad: {} };
const live = [];       // findings that need no reference
const say = m => live.push(m);

const boxes = (p, paths) => p.evaluate(l => l.map(d => {
  const e = document.querySelector(`[data-component-path$=".${d}"]`), b = e && e.getBoundingClientRect();
  return b && { w: b.width, h: b.height, x: b.left + b.width / 2, y: b.top + b.height / 2, top: b.top, bottom: b.bottom };
}), paths);

async function openOverview(p) {
  await p.goto(`${BASE}/data/perspective/client/${PROJECT}/overview`);
  const paths = LAMPS.concat(BUTTONS.map(b => Object.keys(byName).find(k => k.endsWith('/' + b)))).map(k => byName[k]);
  if (!await until(async () => (await boxes(p, paths)).every(Boolean), 40000)) say('overview: a lamp or a zone button never appeared');
}
// The layout has settled when two looks a quarter of a second apart agree.
async function settled(p, paths) {
  let last = '', now;
  await until(async () => { now = await boxes(p, paths); const s = JSON.stringify(now), same = s === last; last = s; return same; });
  return now;
}
async function setTheme(p, theme) {
  await p.evaluate(t => new Promise(done => {
    const l = document.querySelector('link[href*="/data/perspective/themes/"]'), to = l.href.replace(/themes\/[^/]+\.css/, 'themes/' + t + '.css');
    if (l.href === to) return done();
    l.onload = done; l.onerror = done; l.href = to;
  }), theme);
}

// Each lamp must be seen in the colour its state calls for. The line moves while
// this looks, so a lamp counts only in a look the gateway reported the same
// state before and after, and is looked at again until it has had one.
async function lampColours(p, theme, label) {
  const paths = LAMPS.map(k => byName[k]), rule = k => (RECORD ? bindings : ref.bindings)[k + ' props.style.backgroundColor'];
  const colours = (RECORD ? got : ref).vars[theme], wrong = {}, used = new Set();
  const waiting = new Set(LAMPS.keys());
  await until(async () => {
    const at = await boxes(p, paths), a = await gatewayState();
    const px = await pixels(p, hexAt, at.map(b => [b.x, b.y]));
    const b = await gatewayState();
    for (const i of [...waiting]) {
      const want = pick(rule(LAMPS[i]), a);
      if (want !== pick(rule(LAMPS[i]), b)) continue;
      if (px[i] === colours[want]) { waiting.delete(i); used.add(want); } else wrong[i] = `${px[i]}, should be ${colours[want]} (${want})`;
    }
    return !waiting.size;
  }, 15000);
  for (const i of waiting) say(`overview ${theme}${label}: ${LAMPS[i]} is drawn ${wrong[i] || 'in a state that never held still'}`);
  return used;
}

async function overview(browser) {
  const p = await browser.newPage({ viewport: { width: 1366, height: 640 } });
  await openOverview(p);
  const buttonPaths = BUTTONS.map(pathOf), lampPaths = LAMPS.map(k => byName[k]);
  const rail = buttonPaths[0].split(':').slice(0, -3).join(':');
  for (const [w, h] of SIZES) {
    await p.setViewportSize({ width: w, height: h });
    const all = await settled(p, lampPaths.concat(buttonPaths, rail));
    const size = got.size[`${w}x${h}`] = {}, buttons = all.slice(LAMPS.length, -1), box = all[all.length - 1];
    LAMPS.forEach((k, i) => { size[k] = { width: all[i].w, height: all[i].h }; });
    BUTTONS.forEach((k, i) => { size[k] = { width: buttons[i].w, height: buttons[i].h }; });
    const hidden = buttons.filter(b => b.bottom > box.bottom + 0.5 || b.top < box.top - 0.5).length;
    if (hidden && !RECORD) say(`overview ${w}x${h}: ${hidden} zone button(s) out of view`);
  }
  // Tall enough that a version whose rail scrolls still shows every lamp.
  await p.setViewportSize({ width: 1366, height: 900 });
  await settled(p, lampPaths);
  const seen = new Set();
  for (const theme of THEMES) {
    await setTheme(p, theme);
    got.vars[theme] = await p.evaluate(([vars, src]) => {
      const hex = eval(src), s = document.createElement('span'), out = {}; document.body.appendChild(s);
      for (const v of vars) { s.style.color = `var(${v})`; out[v] = hex(getComputedStyle(s).color); }
      s.remove();
      return out;
    }, [VARS, HEX]);
    for (const c of await lampColours(p, theme, '')) seen.add(c);
  }

  // Again with something wrong, so that the reds and ambers are looked at too.
  const setup = async press => {
    await p.goto(`${BASE}/data/perspective/client/${PROJECT}/setup`);
    await p.getByText('CLEAR ALL FAULTS', { exact: true }).waitFor({ timeout: 40000 });
    await press();
  };
  const FAULTS = { WrapperFilmFeed: 'Wrapper film feed', GuardOpen: 'Guard open', RobotAxisFault: 'Robot axis fault' };
  try {
    await setup(async () => {
      for (const [name, label] of Object.entries(FAULTS)) {
        const y = (await p.getByText(label, { exact: true }).boundingBox()).y;
        const all = await p.getByText('INJECT', { exact: true }).all();
        const far = await Promise.all(all.map(async b => Math.abs((await b.boundingBox()).y - y)));
        await all[far.indexOf(Math.min(...far))].click();
        if (!await until(async () => (await gatewayState()).faults[name])) say(`setup: INJECT did not raise ${name}`);
      }
    });
    await openOverview(p);
    await settled(p, lampPaths);
    await setTheme(p, 'dark-cool');
    for (const c of await lampColours(p, 'dark-cool', ' with faults')) seen.add(c);
  } finally {
    await setup(() => p.getByText('CLEAR ALL FAULTS', { exact: true }).click());
    if (!await until(async () => !Object.values((await gatewayState()).faults).some(Boolean))) say('setup: the injected faults did not clear');
    // Leave no pile of unacknowledged alarms behind for whoever looks next.
    await p.goto(`${BASE}/data/perspective/client/${PROJECT}/alarms`);
    await p.getByText(/^UNACKED \d+$/).waitFor({ timeout: 40000 });
    if (!await acknowledgeAll(p)) say('alarms: the alarms raised here could not all be acknowledged');
  }
  for (const v of ['--md-run', '--md-fault', '--md-warn', '--md-beam-off']) if (!seen.has(v)) say(`overview: no lamp was seen in ${v}`);
  await p.close();
}

// The page's own badge and lamps, put through their states by what it is told.
const HUD = {
  running: { pill: 'run', edit: s => { s.line.running = true; } },
  stopped: { pill: 'idle', edit: s => { s.line.running = false; } },
  fault: { pill: 'flt', edit: s => { s.faults.RobotAxisFault = true; for (const k in s.safety) s.safety[k] = false; s.geometry.reach.ok = false; } },
  stale: { pill: 'run', edit: s => { s.line.running = true; s.quality = { ok: false, stale: true, bad: [], worst: '' }; } },
};
async function hud(browser, theme) {
  const p = await browser.newPage({ viewport: { width: 1366, height: 640 } });
  const base = await gatewayState();
  base.faults = Object.fromEntries(Object.keys(base.faults).map(k => [k, false]));
  base.robot.fault = false; base.quality = { ok: true, stale: false, bad: [], worst: '' };
  for (const k in base.safety) base.safety[k] = true;
  base.geometry.reach.ok = true;
  base.pallets.forEach(d => { d.present = true; d.cases = 30; d.layer = 2; });
  let told = base;
  await p.route(/admin\?cmd=state/, r => r.fulfill({ json: told }).catch(() => {}));
  await p.goto(DOC(`cell3d?theme=${theme}`));
  got.hud[theme] = {};
  for (const [name, st] of Object.entries(HUD)) {
    told = JSON.parse(JSON.stringify(base)); st.edit(told);
    const there = await until(() => p.evaluate(([pill, stale]) => !!window.__cellScene &&
      document.getElementById('statepill').classList.contains(pill) &&
      document.getElementById('l-link').classList.contains(stale ? 'wrn' : 'on'), [st.pill, name === 'stale']), 60000);
    if (!there) { say(`3D ${theme}: the page never showed ${name}`); continue; }
    const r = await p.evaluate(src => {
      const hex = eval(src), out = {}, pts = {};
      const dull = e => { let o = 1, f = ''; for (; e; e = e.parentElement) { const c = getComputedStyle(e); o *= c.opacity; if (c.filter !== 'none') f += c.filter; } return o + f; };
      const look = (key, e, props, dx) => { const c = getComputedStyle(e), b = e.getBoundingClientRect();
        for (const k of props) out[key + ' ' + k] = k === 'boxShadow' ? c[k] : hex(c[k]);
        out[key + ' opacity and filter'] = dull(e);
        if (dx !== null) pts[key + ' pixel'] = [b.left + (dx || b.width / 2), b.top + b.height / 2]; };
      const $ = id => document.getElementById(id);
      look('badge', $('statepill'), ['backgroundColor', 'color', 'borderTopColor'], 5);
      for (const id of ['l-estop', 'l-guards', 'l-air', 'l-int', 'l-link']) look('lamp ' + id.slice(2), $(id), ['backgroundColor', 'boxShadow']);
      look('reach', $('v-reach'), ['color'], null);
      const done = document.querySelector('.layers span.done'), part = document.querySelector('.layers span.part');
      look('layer done', done, ['backgroundColor']); look('layer part', part, ['backgroundColor']);
      return { out, pts };
    }, HEX);
    const px = await pixels(p, hexAt, Object.values(r.pts));
    Object.keys(r.pts).forEach((k, i) => { r.out[k] = px[i]; });
    got.hud[theme][name] = r.out;
    // Whatever the recorded colours are, the badge has to be readable: WCAG AA, 4.5 to 1.
    const light = h => [1, 3, 5].map(k => parseInt(h.substr(k, 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4).reduce((t, c, k) => t + c * [0.2126, 0.7152, 0.0722][k], 0);
    const [hi, lo] = [light(r.out['badge color']), light(r.out['badge backgroundColor'])].sort((a, b) => b - a), ratio = (hi + 0.05) / (lo + 0.05);
    if (ratio < 4.5) say(`3D ${theme}: the badge ${name} has a contrast of ${ratio.toFixed(1)}, wanted 4.5`);
  }
  await p.unrouteAll({ behavior: 'ignoreErrors' });
  await p.close();
}

async function beams(browser, quality) {
  const p = await browser.newPage({ viewport: { width: 640, height: 400 } });
  let blocked = false;
  await p.route(/admin\?cmd=state/, async r => {
    const a = await r.fetch(), j = await a.json();
    for (const k of Object.keys((j.conv || {}).pe || {})) j.conv.pe[k] = blocked;
    await r.fulfill({ response: a, json: j });
  });
  await p.goto(DOC(`cell3d?theme=dark-cool&camera=infeed&hud=0&quality=${quality}`));
  await p.waitForFunction(() => window.__cellScene, null, { timeout: 60000 });
  await p.waitForFunction(() => { window.__beams = []; window.__cellScene.traverse(o => {
    if (o.isMesh && o.material && o.material.type === 'MeshBasicMaterial' && o.geometry.type === 'CylinderGeometry') window.__beams.push(o); });
    return window.__beams.length; }, null, { timeout: 60000 }).catch(() => {});
  // Beams are 16 mm across and part see-through. Fat and solid, the pixels in
  // the middle of one are the colour and nothing else. The fence comes away too:
  // this camera looks through it.
  const fat = await p.evaluate(() => { let n = 0; window.__cellScene.traverse(o => {
    if (/^fencePanel/.test(o.name)) { o.visible = false; return; }
    if (!o.isMesh || !o.material || o.material.type !== 'MeshBasicMaterial' || o.geometry.type !== 'CylinderGeometry') return;
    o.scale.set(9, 1, 9); Object.defineProperty(o.material, 'opacity', { get: () => 1, set() {} }); n++; });
    return n; });
  if (!fat) say(`3D ${quality}: no beams found`);
  for (const state of ['clear', 'blocked']) {
    blocked = state === 'blocked';
    // The page has taken the state in once every eye says so.
    await until(() => p.evaluate(b => window.__beams.every(o => (o.material.color.r > o.material.color.g) === b), blocked), 60000);
    const want = RECORD ? await p.evaluate(() => { let c; window.__cellScene.traverse(o => {
      if (o.isMesh && o.material.type === 'MeshBasicMaterial' && o.geometry.type === 'CylinderGeometry') c = '#' + o.material.color.getHexString(); }); return c; })
      : ref.beam[state];
    let n = 0;
    await until(async () => (n = await pixels(p, countHex, want)) >= 200, quality === 'hd' ? 40000 : 15000);
    if (n < 200) say(`3D ${quality}: a ${state} beam should be drawn ${want}; ${n} pixels are`);
    got.beam[state] = want;
  }
  await p.unrouteAll({ behavior: 'ignoreErrors' });
  await p.close();
}

// The ring says what the badge says, so its three colours are locked as well.
async function rings(browser, quality) {
  const p = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  let told = 'running';
  await p.route(/admin\?cmd=state/, async r => {
    const a = await r.fetch(), j = await a.json();
    for (const k of Object.keys(j.faults)) j.faults[k] = false;
    j.robot.fault = false; j.quality = { ok: true, stale: false, bad: [], worst: '' };
    j.line.running = told !== 'stopped';
    if (told === 'fault') j.faults.WrapperFilmFeed = true;   // one that tints no part of the robot
    await r.fulfill({ response: a, json: j });
  });
  await p.goto(DOC(`cell3d?theme=dark-cool&camera=robot&hud=0&quality=${quality}`));
  await p.waitForFunction(() => window.__cellScene && window.__cellScene.getObjectByName('statusRing'), null, { timeout: 60000 });
  // What stands in front of the ring from this camera comes away, the page's line of text about the link included, and the ring is made a band: as
  // drawn it is three pixels thick, nearly all of them blended with what is behind.
  await p.evaluate(() => window.__cellScene.traverse(o => { if (/^(fenceRun|InfeedConveyor|Gripper)/.test(o.name)) o.visible = false; if (o.name === 'statusRing') o.scale.z = 6; }));
  await p.evaluate(() => { for (const e of document.querySelectorAll('#link, .tag3d')) e.style.visibility = 'hidden'; });
  for (const state of ['running', 'stopped', 'fault']) {
    told = state;
    await until(() => p.evaluate(c => document.getElementById('statepill').classList.contains(c), { running: 'run', stopped: 'idle', fault: 'flt' }[state]), 60000);
    const want = RECORD ? { running: '#46d07c', stopped: '#8b98a3', fault: '#f0565e' }[state] : ref.ring[state];
    let n = 0;
    await until(async () => (n = await pixels(p, countHex, want)) >= 300, quality === 'hd' ? 40000 : 15000);
    if (n < 300) say(`3D ${quality}: the ${state} ring should be drawn ${want}; ${n} pixels are`);
    got.ring[state] = want;
  }
  await p.unrouteAll({ behavior: 'ignoreErrors' });
  await p.close();
}

async function cad(browser) {
  const p = await browser.newPage({ viewport: { width: 1000, height: 560 } });
  await p.route(/cad\?f=alarms/, async r => {
    const a = await r.fetch(), j = await a.json(), key = j.key || 'CadPart';
    j.alarms = ['Critical', 'High', 'Medium'].map((priority, i) => ({ name: 'Check ' + i, label: 'Check ' + i, active: true,
      acked: false, priority, time: '00:00:00', state: 'Active, Unacknowledged', source: 'check' + i,
      part: ['upperarm', 'forearm', 'base'][i], [key]: ['upperarm', 'forearm', 'base'][i] }));
    await r.fulfill({ response: a, json: j });
  });
  await p.goto(DOC('cadview'));
  await p.waitForSelector('.arow .st.un', { timeout: 40000 });
  got.cad = await p.evaluate(src => { const hex = eval(src), c = q => hex(getComputedStyle(document.querySelector(q)).color);
    return { count: c('#aCount.hot'), critical: c('.p-Critical'), high: c('.p-High'), medium: c('.p-Medium'), unacked: c('.st.un') }; }, HEX);
  // Paint and highlight off, glow full on: what is left on the part is the red.
  got.cad.part = await p.evaluate(() => { let red; window.__cadScene.traverse(o => {
    if (!o.isMesh || !/^(upperarm|forearm)$/.test(o.name)) return;
    red = '#' + o.material.emissive.getHexString();
    o.material.color.multiplyScalar = () => o.material.color.set(0);
    Object.defineProperty(o.material, 'emissiveIntensity', { get: () => 1, set() {} }); }); return red; });
  if (!RECORD) {
    let n = 0;
    await until(async () => (n = await pixels(p, countHex, ref.cad.part)) >= 500, 15000);
    if (n < 500) say(`CAD: a part in alarm should glow ${ref.cad.part}; ${n} pixels do`);
  }
  await p.unrouteAll({ behavior: 'ignoreErrors' });
  await p.close();
}

const ref = RECORD ? null : JSON.parse(fs.readFileSync(REF, 'utf8'));

(async () => {
  const browser = await chromium.launch();
  const errors = watch(browser);
  if (!PART || PART === 'overview') await overview(browser);
  if (!PART || PART === 'hud') await Promise.all([0, 1].map(async k => { for (const t of THEMES.filter((_, i) => i % 2 === k)) await hud(browser, t); }));
  if (!PART || PART === 'scene') { await beams(browser, 'sd'); await rings(browser, 'sd'); await cad(browser); }
  if (!RECORD && (!PART || PART === 'hd')) { await beams(browser, 'hd'); await rings(browser, 'hd'); }
  errors.check();
  await browser.close();
  if (RECORD) {
    fs.writeFileSync(REF, JSON.stringify(got, null, 1) + '\n');
    console.log(`recorded from ${PROJECT}` + (live.length ? ' WITH FINDINGS:\n' + live.join('\n') : ''));
    process.exit(live.length ? 1 : 0);
  }
  const KEYS = { overview: ['bindings', 'vars', 'size'], hud: ['hud'], scene: ['beam', 'ring', 'cad'], hd: ['beam', 'ring'] }[PART];
  const only = o => KEYS ? Object.fromEntries(KEYS.map(k => [k, o[k]])) : o;
  let checked = 0;
  (function same(want, have, at) {
    for (const k of new Set([...Object.keys(want), ...Object.keys(have || {})])) {
      const w = want[k], h = (have || {})[k], here = at ? `${at} / ${k}` : k;
      if (w && typeof w === 'object') { same(w, h, here); continue; }
      checked++;
      if (here.startsWith('size')) { if (!(h >= w - 0.01)) say(`${here}: ${h} px, recorded ${w}`); }
      else if (w !== h) say(`${here}: ${h}, recorded ${w}`);
    }
  })(only(ref), only(got), '');
  for (const m of live) console.log(m);
  console.log(live.length ? `status-colours: ${live.length} difference(s)` : `status-colours: ${checked} values as recorded`);
  process.exit(live.length ? 1 : 0);
})();
