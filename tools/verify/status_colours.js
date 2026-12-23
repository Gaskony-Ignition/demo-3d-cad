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
//              themes; and the middle pixel of every lamp on the live page is
//              one of those colours. Also the sizes that make a state readable
//              and pressable: the drive lamps and the zone STOP / START buttons
//              are no smaller than recorded, and all eight zones are in view.
//   3D cell    each state class of the HUD (lamps, badge, layer bars), computed,
//              in all six themes; the photo-eye beams by pixel, clear and
//              blocked, in SD and in HD.
//   CAD        the alarm panel's reds and amber, computed; the red put on a part
//              in alarm, by pixel.
//
//   node tools/verify/status_colours.js <gateway-url>
//   MHD_PROJECT=<project> node tools/verify/status_colours.js <url> --record
//
// --record rewrites the reference from the project named. Only do that from a
// released version whose colours are the ones wanted.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const RECORD = process.argv.includes('--record');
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
const byName = {}, bindings = {};
(function walk(n, names, idx) {
  const key = names.join('/');
  byName[key] = idx.join(':');
  for (const [prop, b] of Object.entries(n.propConfig || {})) {
    if (/color/i.test(prop)) bindings[key + ' ' + prop] = JSON.stringify(b.binding);
  }
  (n.children || []).forEach((c, i) => walk(c, names.concat(c.meta.name), idx.concat(i)));
})(JSON.parse(fs.readFileSync(VIEW, 'utf8')).root, [], [0]);
const VARS = [...new Set(Object.values(bindings).join(' ').match(/--md-[a-z0-9-]+/g))].sort();
const DRIVE = ['CellZ3/Hz', 'CellZ4/Hz'];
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

const got = { bindings, vars: {}, size: {}, hud: {}, beam: {}, cad: {} };
const live = [];       // findings that need no reference
const say = m => live.push(m);

async function overview(browser) {
  const p = await browser.newPage({ viewport: { width: 1366, height: 640 } });
  await p.goto(`${BASE}/data/perspective/client/${PROJECT}`);
  await p.waitForSelector('[data-component-path]', { timeout: 40000 });
  await p.waitForTimeout(4000);
  for (const [w, h] of SIZES) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(1200);
    const r = await p.evaluate(([drive, buttons]) => {
      const box = d => { const e = document.querySelector(`[data-component-path$=".${d}"]`);
        const b = e && e.getBoundingClientRect(); return b && { w: b.width, h: b.height, top: b.top, bottom: b.bottom }; };
      const rail = document.querySelector(`[data-component-path$=".${buttons[0].split(':').slice(0, -3).join(':')}"]`).getBoundingClientRect();
      return { drive: drive.map(box), buttons: buttons.map(box), rail: { top: rail.top, bottom: rail.bottom } };
    }, [DRIVE.map(pathOf), BUTTONS.map(pathOf)]);
    const min = (l, k) => Math.min(...l.map(b => b ? b[k] : 0));
    got.size[`${w}x${h}`] = { driveLampWidth: min(r.drive, 'w'), driveLampHeight: min(r.drive, 'h'), zoneButtonWidth: min(r.buttons, 'w') };
    const hidden = r.buttons.filter(b => !b || b.bottom > r.rail.bottom + 0.5 || b.top < r.rail.top - 0.5).length;
    if (hidden && !RECORD) say(`overview ${w}x${h}: ${hidden} zone button(s) out of view`);
  }
  await p.setViewportSize({ width: 1366, height: 640 });
  for (const theme of THEMES) {
    await p.evaluate(t => { const l = document.querySelector('link[href*="/data/perspective/themes/"]');
      l.href = l.href.replace(/themes\/[^/]+\.css/, 'themes/' + t + '.css'); }, theme);
    await p.waitForTimeout(1200);
    const r = await p.evaluate(([vars, src]) => {
      const hex = eval(src), s = document.createElement('span'), out = {}; document.body.appendChild(s);
      for (const v of vars) { s.style.color = `var(${v})`; out[v] = hex(getComputedStyle(s).color); }
      s.remove();
      const lamps = [...document.querySelectorAll('[data-component-path]')].filter(e => {
        const c = getComputedStyle(e), b = e.getBoundingClientRect();
        return c.borderTopLeftRadius === '50%' && b.width > 5 && b.width < 40 && b.bottom < innerHeight && e.checkVisibility();
      }).map(e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
      return { out, lamps };
    }, [VARS, HEX]);
    got.vars[theme] = r.out;
    if (r.lamps.length < 20) say(`overview ${theme}: only ${r.lamps.length} lamps found`);
    const px = await pixels(p, hexAt, r.lamps);
    const known = new Set(Object.values((RECORD ? got : ref).vars[theme]));
    px.forEach((c, i) => { if (!known.has(c)) say(`overview ${theme}: the lamp at ${r.lamps[i].map(Math.round)} is drawn ${c}, which is no status colour`); });
  }
  await p.close();
}

async function hud(browser, theme) {
  const p = await browser.newPage({ viewport: { width: 640, height: 400 } });
  await p.goto(DOC(`cell3d?theme=${theme}`));
  await p.waitForFunction(() => window.__cellScene, null, { timeout: 60000 });
  got.hud[theme] = await p.evaluate(src => {
    const hex = eval(src), out = {}, host = document.createElement('div');
    document.body.appendChild(host);
    const put = (html, key, props) => { host.innerHTML = html; const e = host.querySelector('.probe'), c = getComputedStyle(e);
      for (const k of props) out[key + ' ' + k] = k === 'boxShadow' ? c[k] : hex(c[k]);
      if (c.opacity !== '1' || c.filter !== 'none') out[key + ' dulled'] = c.opacity + ' ' + c.filter; };
    for (const s of ['on', 'bad', 'wrn']) put(`<i class="probe led ${s}"></i>`, 'lamp ' + s, ['backgroundColor', 'boxShadow']);
    for (const s of ['run', 'idle', 'flt', 'mode']) put(`<b class="probe pill ${s}">x</b>`, 'badge ' + s, ['backgroundColor', 'color', 'borderTopColor']);
    for (const s of ['done', 'part']) put(`<div class="layers"><span class="probe ${s}"></span></div>`, 'layer ' + s, ['backgroundColor']);
    for (const s of ['ok', 'warn']) put(`<div class="row"><span class="probe v ${s}">x</span></div>`, 'value ' + s, ['color']);
    host.remove();
    return out;
  }, HEX);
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
    await p.waitForTimeout(quality === 'hd' ? 5000 : 2500);
    const want = RECORD ? await p.evaluate(() => { let c; window.__cellScene.traverse(o => {
      if (o.isMesh && o.material.type === 'MeshBasicMaterial' && o.geometry.type === 'CylinderGeometry') c = '#' + o.material.color.getHexString(); }); return c; })
      : ref.beam[state];
    const n = await pixels(p, countHex, want);
    if (n < 200) say(`3D ${quality}: a ${state} beam should be drawn ${want}; ${n} pixels are`);
    got.beam[state] = want;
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
  await p.waitForTimeout(2500);
  if (!RECORD) {
    const n = await pixels(p, countHex, ref.cad.part);
    if (n < 500) say(`CAD: a part in alarm should glow ${ref.cad.part}; ${n} pixels do`);
  }
  await p.unrouteAll({ behavior: 'ignoreErrors' });
  await p.close();
}

const ref = RECORD ? null : JSON.parse(fs.readFileSync(REF, 'utf8'));

(async () => {
  const browser = await chromium.launch();
  await overview(browser);
  for (const t of THEMES) await hud(browser, t);
  await beams(browser, 'sd');
  await cad(browser);
  if (!RECORD) await beams(browser, 'hd');
  await browser.close();
  if (RECORD) {
    fs.writeFileSync(REF, JSON.stringify(got, null, 1) + '\n');
    console.log(`recorded from ${PROJECT}` + (live.length ? ' WITH FINDINGS:\n' + live.join('\n') : ''));
    process.exit(live.length ? 1 : 0);
  }
  let checked = 0;
  (function same(want, have, at) {
    for (const k of new Set([...Object.keys(want), ...Object.keys(have || {})])) {
      const w = want[k], h = (have || {})[k], here = at ? `${at} / ${k}` : k;
      if (w && typeof w === 'object') { same(w, h, here); continue; }
      checked++;
      if (here.startsWith('size')) { if (!(h >= w - 1)) say(`${here}: ${h} px, recorded ${w}`); }
      else if (w !== h) say(`${here}: ${h}, recorded ${w}`);
    }
  })(ref, got, '');
  for (const m of live) console.log(m);
  console.log(live.length ? `status-colours: ${live.length} difference(s)` : `status-colours: ${checked} values as recorded`);
  process.exit(live.length ? 1 : 0);
})();
