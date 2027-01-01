// The 3D cell and the CAD page: every control on them, used on the real page and
// checked in the running scene, in the tags or on the gateway's disk.
//
//   node tools/test/suite-models.js http://localhost:8588
//   ONLY=cad  or  ONLY=3d  runs one half
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const L = require('./lib.js');
const { painting } = require('../verify/ready.js');
const { until, tagIs, tagHolds, tag, comp, open, fresh, web } = L;

const tests = [];
const test = (name, fn) => tests.push([name, async b => { await fresh(); await fn(b); }]);
const press = (p, view, name, popup) => comp(p, view, name, popup).click();
const frameOf = (p, part) => until('the ' + part + ' frame', async () => p.frames().find(f => f.url().includes('/' + part)));

// ---- 3D cell ---------------------------------------------------------------
// What these tests look at does not need the picture: see painting().
const alive = async f => { await drawn(f); await painting(f, false); };
const drawn = f => f.waitForFunction(() => window.__cellScene && document.getElementById('statepill').textContent.length > 1, null, { timeout: 60000 });
async function cell(b, query, size = [900, 500]) {
  const p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
  await p.goto(web('cell3d?' + (query || ''))); await alive(p);
  return p;
}
// What the camera sees, from the scene itself: where the machine's base projects to.
const view3d = p => p.evaluate(() => { const c = window.__cellCamera; return [c.position.x, c.position.y, c.position.z].map(v => Math.round(v * 100) / 100); });
const moved = (p, was, what) => until(what, async () => { const n = await view3d(p); return n.some((v, i) => Math.abs(v - was[i]) > 0.15); });
const still = p => { let last = ''; return until('the camera to rest', async () => { const n = JSON.stringify(await view3d(p)), same = n === last; last = n; return same; }, 20000, 400); };

test('3d cameras: all six buttons, and ?camera= opens on each', async b => {
  const p = await cell(b, 'camera=overview'), seen = new Set([JSON.stringify(await view3d(p))]);
  for (const name of ['Robot', 'Pallet 1', 'Pallet 2', 'Infeed', 'Top', 'Overview']) {
    const was = await view3d(p);
    await p.getByRole('button', { name, exact: true }).click();
    await moved(p, was, `the camera to go to ${name}`);
    await p.locator('.cam.active', { hasText: name }).waitFor(); await still(p);
    const there = await view3d(p), slug = name.toLowerCase().replace(' ', '');
    seen.add(JSON.stringify(there));
    const q = await cell(b, 'camera=' + slug); await still(q);
    const opened = await view3d(q); await q.close();
    if (opened.some((v, i) => Math.abs(v - there[i]) > 0.05)) throw new Error(`?camera=${slug} opens at ${opened}, the button goes to ${there}`);
  }
  if (seen.size < 6) throw new Error('two cameras look from the same place');
});
test('3d mouse: drag turns, shift-drag pans, wheel zooms; each lets go of the preset', async b => {
  const p = await cell(b);
  const drag = async mod => { if (mod) await p.keyboard.down(mod); await p.mouse.move(450, 250); await p.mouse.down(); await p.mouse.move(560, 300, { steps: 5 }); await p.mouse.up(); if (mod) await p.keyboard.up(mod); };
  for (const [what, act] of [['drag', () => drag()], ['shift-drag', () => drag('Shift')], ['wheel', async () => { await p.mouse.move(450, 250); for (let i = 0; i < 4; i++) await p.mouse.wheel(0, -120); }]]) {
    await p.getByRole('button', { name: 'Overview', exact: true }).click(); await still(p);
    const was = await view3d(p); await act(); await moved(p, was, what + ' to move the camera');
    if (await p.locator('.cam.active').count()) throw new Error(what + ' left a camera button lit');
  }
});
test('3d touch: a pinch zooms', async b => {
  const c = await b.newContext({ hasTouch: true, viewport: { width: 900, height: 500 } }), p = await c.newPage();
  await p.goto(web('cell3d')); await alive(p); await still(p);
  const was = await view3d(p), s = await c.newCDPSession(p);
  const at = d => [{ x: 450 - d, y: 250, id: 0 }, { x: 450 + d, y: 250, id: 1 }];
  await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(50) });
  for (const d of [80, 120, 170]) await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(d) });
  await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await moved(p, was, 'the pinch to zoom');
  const r = v => Math.hypot(...v); if (!(r(await view3d(p)) < r(was))) throw new Error('spreading two fingers zoomed out');
});
test('3d page options: hud, watermark, theme, scene', async b => {
  // Wide, because at 900 px and under the watermark gives way by itself.
  const p = await cell(b, 'hud=0&watermark=0&theme=light-warm&scene=code', [1200, 600]);
  if (await p.locator('#state').isVisible() || await p.locator('#cams').isVisible()) throw new Error('hud=0 left the cards on');
  if (await p.locator('#wm').isVisible()) throw new Error('watermark=0 left the label on');
  const bg = await p.evaluate(() => document.documentElement.style.getPropertyValue('--bg')); if (bg !== '#f6f1e9') throw new Error('theme=light-warm drew ' + bg);
  if (await p.evaluate(() => !!window.__cellScene.getObjectByName('lookFloor'))) throw new Error('scene=code drew the dressed cell');
});
test('3d HD button switches the page to HD and back', async b => {
  const p = await open(b, '/'); const hall = async () => { const f = p.frames().find(x => x.url().includes('/cell3d')); return f ? f.evaluate(() => !!window.__cellScene && !!window.THREE_HD).catch(() => null) : null; };
  await alive(await frameOf(p, 'cell3d')); if (await hall()) throw new Error('it opened in HD');
  await press(p, 'Cell3D', 'HeaderSlot/Header/HdToggle'); await until('HD', async () => await hall() === true, 40000);
  await press(p, 'Cell3D', 'HeaderSlot/Header/HdToggle'); await until('standard again', async () => await hall() === false, 40000);
});
const FIELDS = { 'GroupCase/Row/FieldCaseW': ['CaseW_mm', 320], 'GroupCase/Row/FieldCaseD': ['CaseD_mm', 260], 'GroupCase/Row/FieldCaseH': ['CaseH_mm', 240],
  'GroupPallet/Row/FieldPalletW': ['PalletW_mm', 1300], 'GroupPallet/Row/FieldPalletD': ['PalletD_mm', 1100], 'GroupPallet/Row/FieldPalletH': ['PalletH_mm', 150],
  'GroupPattern/Row/FieldCasesPerLayer': ['CasesPerLayer', 8], 'GroupPattern/Row/FieldLayers': ['Layers', 4],
  'GroupInfeed/Row/FieldConvHeight': ['ConvHeight_mm', 950], 'GroupInfeed/Row/FieldConvLength': ['ConvLength_mm', 3600], 'GroupInfeed/Row/FieldConvWidth': ['ConvWidth_mm', 700],
  'GroupStations/Row/FieldStation1X': ['Station1_X_mm', -1200], 'GroupStations/Row/FieldStation1Z': ['Station1_Z_mm', -1400],
  'GroupStations/Row/FieldStation2X': ['Station2_X_mm', -1250], 'GroupStations/Row/FieldStation2Z': ['Station2_Z_mm', 1450] };
test('3d Geometry drawer: opens, all fifteen fields write their tag, closes', async b => {
  const p = await open(b, '/'); const G = 'Body/GeomPanel/GeomBody/', wide = async () => (await comp(p, 'Cell3D', 'Body/GeomPanel').boundingBox()).width;
  const f = await frameOf(p, 'cell3d'); await alive(f);
  await press(p, 'Cell3D', 'HeaderSlot/Header/GeomToggle'); await until('the drawer open', async () => await wide() > 300);
  for (const [field, [t, v]] of Object.entries(FIELDS)) {
    const box = comp(p, 'Cell3D', G + field + '/V'); await box.click(); const input = box.locator('input').first();
    await input.press('Control+a'); await input.fill(String(v)); await input.press('Enter'); await tagIs('Config/' + t, v);
  }
  // The cell is rebuilt from the tags, and the page says so.
  await until('the cell rebuilt', () => f.evaluate(() => Math.abs(window.__cellScene.getObjectByName('Station1').position.x + 1.2) < 1e-6 && /Machine geometry changed/.test(document.getElementById('geo').textContent)));
  await press(p, 'Cell3D', 'HeaderSlot/Header/GeomToggle'); await until('the drawer shut', async () => await wide() < 1);
});
test('3d Geometry presets', async b => {
  const p = await open(b, '/'); const G = 'Body/GeomPanel/GeomBody/Presets/';
  const f = await frameOf(p, 'cell3d'); await alive(f);
  await press(p, 'Cell3D', 'HeaderSlot/Header/GeomToggle');
  for (const [btn, per, layers] of [['PresetEuroTall', 8, 4], ['PresetSmallDense', 30, 5], ['PresetDefault', 12, 5]]) {
    await press(p, 'Cell3D', G + btn); await tagHolds('Config/CasesPerLayer', per); await tagIs('Config/Layers', layers);
    await until('the page on the new pattern', () => f.evaluate(n => document.querySelector('.pal-h .n').textContent.endsWith('/ ' + n), per * layers));
  }
});
test('3d a parts list changed on the gateway rebuilds an open page', async b => {
  // The file is changed where the Designer would save it; the Designer itself is not run here.
  const p = await cell(b), file = `/usr/local/bin/ignition/data/projects/${L.PROJECT}/com.inductiveautomation.perspective/views/Machine/Scene/view.json`;
  const at = () => p.evaluate(() => window.__cellScene.getObjectByName('column').position.y);
  const was = await at(), docker = (...a) => require('child_process').execFileSync('docker', ['exec', '-u', 'ignition', L.GATEWAY, ...a], { encoding: 'utf8', maxBuffer: 1e7 });
  const text = docker('cat', file), doc = JSON.parse(text), column = doc.custom.parts.find(x => x.name === 'column'); column.at[1] = column.at[1] + 0.25;
  const put = t => require('child_process').execFileSync('docker', ['exec', '-i', '-u', 'ignition', L.GATEWAY, 'sh', '-c', `cat > '${file}'`], { input: t });
  try { put(JSON.stringify(doc, null, 2)); await until('the column moved in the open page', async () => Math.abs(await at() - was - 0.25) < 1e-6); } finally { put(text); }
  await until('and back', async () => Math.abs(await at() - was) < 1e-6);
});
test('3d the page says what is wrong: fault, stale data, no gateway', async b => {
  L.expectError(/ERR_FAILED/);                 // the page is cut off from the gateway, on purpose
  const p = await cell(b);
  await L.call('api.setFault', 'ConveyorJam', true); await p.locator('#faultbanner.show').waitFor();
  if (!/carton jam/i.test(await p.locator('#faulttext').innerText())) throw new Error('the banner does not name the jam');
  await L.call('api.setFault', 'ConveyorJam', false); await p.locator('#faultbanner.show').waitFor({ state: 'detached' }).catch(() => {});
  await until('the banner gone', async () => !await p.locator('#faultbanner').isVisible());
  let mode = 'stale';
  await p.route(/admin\?cmd=state/, async r => { if (mode === 'down') return r.abort(); const a = await r.fetch(), j = await a.json(); j.quality = { ok: false, stale: true, bad: [], worst: 'Good' }; await r.fulfill({ response: a, json: j }); });
  await until('MACHINE DATA NOT LIVE', async () => /NOT LIVE/.test(await p.locator('#qualitytext').innerText()));
  mode = 'down'; await until('local motion', async () => /showing local motion/.test(await p.locator('#linktext').innerText()));
  await p.unrouteAll({ behavior: 'ignoreErrors' }); await until('live again', async () => /^live from/.test(await p.locator('#linktext').innerText()));
});

// ---- CAD: the viewer --------------------------------------------------------
const seenCad = f => f.waitForFunction(() => window.__cad && document.getElementById('boot') && getComputedStyle(document.getElementById('boot')).display === 'none' || window.__cad && !document.getElementById('boot'), null, { timeout: 60000 });
async function viewer(b, q = '') { const p = await b.newPage({ viewport: { width: 1100, height: 560 } }); await p.goto(web('cadview' + q)); await seenCad(p); return p; }
const partAt = (p, n) => p.evaluate(x => window.__cad.screenPoint(x), n);
test('3d a gateway that hangs is called stopped data within 15 s, on an open page and on a new one', async b => {
  L.expectError(/falling back to the built-in geometry/);      // a page that opens without an answer has no sizes to build the parts list with
  const p = await cell(b), stopped = (q, ms) => until('data has stopped', async () => /data has stopped/.test(await q.locator('#linktext').innerText()), ms);
  await until('live', async () => /^live from/.test(await p.locator('#linktext').innerText()));
  // The question arrives and is never answered; the connection stays open.
  const asked = [], hang = q => q.route(/admin\?cmd=state/, () => { asked.push(Date.now()); });
  await hang(p); await stopped(p, 15000);
  if (asked.length > 3) throw new Error(`the page put ${asked.length} questions to a gateway that had not answered the first`);
  await p.unrouteAll({ behavior: 'ignoreErrors' }); await until('live again', async () => /^live from/.test(await p.locator('#linktext').innerText()), 15000);
  const q = await b.newPage({ viewport: { width: 900, height: 500 } }); await hang(q); await q.goto(web('cell3d')); await stopped(q, 15000);
});
test('3d a page that stood still itself for ten seconds does not say that the data has stopped', async b => {
  const p = await cell(b); await until('live', async () => /^live from/.test(await p.locator('#linktext').innerText()));
  // Right after a question went out the page does nothing at all for ten seconds, as in a very slow frame.
  await p.evaluate(() => { window.__said = []; new MutationObserver(() => window.__said.push(document.getElementById('linktext').textContent)).observe(document.getElementById('linktext'), { childList: true, characterData: true, subtree: true });
    const ask = window.fetch; window.fetch = (...a) => { const r = ask(...a); if (/cmd=state/.test(a[0]) && !window.__stood) { window.__stood = 1; for (const end = Date.now() + 10000; Date.now() < end;); window.__stood = 2; window.fetch = ask; } return r; }; });
  await until('the page to have stood still', () => p.evaluate(() => window.__stood === 2), 30000); await new Promise(r => setTimeout(r, 1500));
  const said = await p.evaluate(() => window.__said.filter(t => /stopped/.test(t))); if (said.length) throw new Error('it said: ' + said[0]);
});
test('cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel', async b => {
  const p = await viewer(b); const pos = () => partAt(p, 'wrist3');
  const shifts = async (what, act) => { const a = await pos(); await act(); await until(what, async () => { const n = await pos(); return Math.hypot(n.x - a.x, n.y - a.y) > 8; }); };
  await p.locator('#bWire').click(); await until('wireframe', () => p.evaluate(() => { let w; window.__cadScene.traverse(o => { if (o.isMesh && /^upperarm$/.test(o.name)) w = o.material.wireframe; }); return w; }));
  await p.locator('#bWire').click();
  const home = await pos();
  const drag = async button => { await p.mouse.move(550, 460); await p.mouse.down({ button }); await p.mouse.move(650, 420, { steps: 5 }); await p.mouse.up({ button }); };
  await shifts('drag to turn it', () => drag('left')); await shifts('right-drag to pan it', () => drag('right'));
  await shifts('the wheel to zoom', async () => { await p.mouse.move(550, 460); for (let i = 0; i < 4; i++) await p.mouse.wheel(0, -120); });
  await shifts('the turntable to turn', () => p.locator('#bSpin').click()); await p.locator('#bSpin').click();
  await p.locator('#bFit').click();
  await until('Fit to bring it all back in view', async () => { for (const n of await p.evaluate(() => window.__cad.parts())) { const s = await partAt(p, n); if (s.x < 0 || s.y < 0 || s.x > 1100 || s.y > 560) return false; } return true; });
  if (!home) throw new Error('no part position');
});
test('cad viewer: a part picks and filters its alarms, a row frames its part', async b => {
  await L.call('cad.simRaise', 'forearm', 'High'); await L.call('cad.simRaise', 'base', 'Medium');
  const p = await viewer(b); await until('two rows', async () => await p.locator('button.arow').count() === 2);
  const s = await partAt(p, 'forearm'); await p.mouse.click(s.x, s.y);
  await until('the forearm selected and its alarm alone', async () => await p.evaluate(() => window.__cad.filter()) === 'forearm' && await p.locator('button.arow').count() === 1);
  await p.locator('#aFilter').click(); await until('both rows back', async () => await p.locator('button.arow').count() === 2);
  await p.locator('button.arow', { hasText: 'base' }).click(); await until('the base selected', async () => await p.evaluate(() => window.__cad.selected()) === 'base');
  await p.mouse.click(550, 540); await until('nothing selected', async () => await p.evaluate(() => window.__cad.selected()) === null);
});

// ---- CAD: models -----------------------------------------------------------
// Made here, so that what is uploaded is known exactly.
function stl(n) {
  const b = Buffer.alloc(84 + n * 50); b.writeUInt32LE(n, 80);
  for (let i = 0; i < n; i++) [0, 0, 1, i, 0, 0, i + 1, 0, 0, i, 1, 2].forEach((v, k) => b.writeFloatLE(v, 84 + i * 50 + k * 4));
  return b;
}
function zip(files) {
  const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const parts = [], dir = []; let at = 0;
  for (const [name, data] of files) {
    const n = Buffer.from(name), z = zlib.deflateRawSync(data), h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt32LE(crc(data), 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); h.copy(c, 10, 8, 30); c.writeUInt32LE(at, 42);
    parts.push(h, n, z); dir.push(c, n); at += 30 + n.length + z.length;
  }
  const d = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, d, e]);
}
const STEP = fs.readFileSync(path.join(__dirname, 'fixtures', 'bracket.step'));
const shows = async (p, name) => { await until('the page showing ' + name, async () => { const f = p.frames().find(x => x.url().includes('/cadview')); return f && f.url().includes('model=' + name); }, 30000);
  const f = await frameOf(p, 'cadview'); await seenCad(f); return f; };
async function uploads(b) { const p = await open(b, '/cad'); await press(p, 'CadModel', 'HeaderSlot/Header/ManageModels'); await p.locator('#popup-cadModels').waitFor(); return p; }
async function send(p, file, buffer, name) {
  if (name) await comp(p, 'CadModels', 'Name', 'cadModels').locator('input').or(comp(p, 'CadModels', 'Name', 'cadModels')).last().fill(name);
  await comp(p, 'CadModels', 'Upload', 'cadModels').locator('input[type=file]').setInputFiles({ name: file, mimeType: 'application/octet-stream', buffer });
}
const status = (p, want) => until('the popup to say ' + want, async () => { const t = await comp(p, 'CadModels', 'Status', 'cadModels').innerText(); if (!t.includes(want)) throw new Error(`it says "${t}"`); return true; }, 30000);
const wipe = async () => { for (const m of await L.call('cad.models')) await L.call('cad.delete', m.name); };

test('cad upload: STL, zip of STLs and STEP, each shown with its parts and kept byte for byte', async b => {
  await wipe(); const p = await uploads(b), one = stl(12);
  await send(p, 'my part.stl', one); await status(p, 'my_part stored - STL, 1 part file(s)');
  let f = await shows(p, 'my_part'); if ((await f.evaluate(() => window.__cad.parts())).join() !== 'my_part') throw new Error('wrong parts for the STL');
  const back = Buffer.from(await (await fetch(web('cad?model=my_part&f=my_part'))).arrayBuffer()); if (!back.equals(one)) throw new Error('the STL came back changed');
  const names = await (await fetch(web('cad?f=parts&model=my_part'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '["x"]' })).json(); if (names.ok) throw new Error('part names were taken for an STL model');
  await send(p, 'set.zip', zip([['a/left.stl', stl(4)], ['../../right.stl', stl(6)], ['readme.txt', Buffer.from('x')]]), 'pair'); await status(p, 'pair stored - STL, 2 part file(s)');
  f = await shows(p, 'pair'); if ((await f.evaluate(() => window.__cad.parts())).sort().join() !== 'left,right') throw new Error('wrong parts for the zip');
  await send(p, 'bracket.step', STEP); await status(p, 'bracket stored - STEP'); f = await shows(p, 'bracket');
  if ((await f.evaluate(() => window.__cad.parts())).sort().join() !== 'base_plate,pin,post') throw new Error('the STEP parts are ' + await f.evaluate(() => window.__cad.parts()));
  // The names the page read out of the STEP file reach the gateway, where the popup lists them.
  await until('the part names stored', async () => (await L.call('cad.parts', 'bracket')).slice().sort().join() === 'base_plate,pin,post');
  await send(p, 'my part.stl', stl(20)); await status(p, 'my_part replaced');
  f = await shows(p, 'my_part'); await until('the new model shown', async () => /20/.test(await (await frameOf(p, 'cadview')).locator('#mTris').innerText().catch(() => '')));
  // And the menu in the header goes back to the built-in one.
  await p.locator('#popup-cadModels [class*="close"]').first().click(); await p.locator('#popup-cadModels').waitFor({ state: 'detached' });
  await press(p, 'CadModel', 'HeaderSlot/Header/ModelPick'); await p.getByText('UR5 sample (built-in)', { exact: true }).last().click();
  await until('the built-in model', async () => !(await frameOf(p, 'cadview')).url().includes('model='));
});
test('cad upload: what is refused, and why', async b => {
  await wipe(); const p = await uploads(b);
  for (const [file, data, says] of [['text.stl', Buffer.from('solid x\nendsolid x\n'), 'not a binary STL'], ['none.zip', zip([['a.txt', Buffer.from('x')]]), 'no .stl files in the zip'],
    ['bad.zip', zip([['a.stl', Buffer.from('solid')]]), 'a.stl is not a binary STL'], ['fake.step', Buffer.from('hello'), 'not a STEP file']]) { await send(p, file, data); await status(p, says); }
  if ((await L.call('cad.models')).length) throw new Error('a refused file was stored');
});
test('cad delete: two presses, and the page falls back to the built-in model', async b => {
  await wipe(); const p = await uploads(b); await send(p, 'gone.stl', stl(3)); await status(p, 'gone stored'); await shows(p, 'gone');
  await press(p, 'CadModels', 'DeleteRow/Delete', 'cadModels'); await status(p, 'Choose an uploaded model');
  await press(p, 'CadModels', 'DeleteRow/DelModel', 'cadModels'); await p.getByText('gone  (STL)').or(p.getByText('gone (STL)')).last().click();
  await press(p, 'CadModels', 'DeleteRow/Delete', 'cadModels'); await until('the second press asked for', async () => /Press again/.test(await comp(p, 'CadModels', 'DeleteRow/Delete', 'cadModels').innerText()));
  if ((await L.call('cad.models')).length !== 1) throw new Error('one press deleted it');
  await press(p, 'CadModels', 'DeleteRow/Delete', 'cadModels'); await status(p, 'gone deleted');
  if ((await L.call('cad.models')).length) throw new Error('it is still on the gateway');
  await until('the built-in model', async () => !(await frameOf(p, 'cadview')).url().includes('model='));
});

// ---- CAD: simulated alarms ---------------------------------------------------
async function sim(b) { const p = await open(b, '/cad'); await press(p, 'CadModel', 'HeaderSlot/Header/SimulateAlarm'); await p.locator('#popup-cadSim').waitFor(); return p; }
const choose = async (p, menu, label) => { await press(p, 'CadSim', 'RaiseRow/' + menu, 'cadSim'); await p.getByText(label, { exact: true }).last().click(); };
const slotIs = (p, n, want) => until(`slot ${n} to say ${want}`, async () => { const t = await comp(p, 'CadSim', `Slot${n}/Text`, 'cadSim').innerText(); if (!t.includes(want)) throw new Error(`it says "${t}"`); return true; });
test('cad simulate: raise on four parts, a fifth is refused, acknowledge and clear each, then all', async b => {
  const p = await sim(b), parts = ['base', 'forearm', 'shoulder', 'upperarm'], pri = ['Critical', 'High', 'Medium', 'Low'];
  await press(p, 'CadSim', 'RaiseRow/Raise', 'cadSim'); await until('no part chosen refused', async () => /choose a part/.test(await comp(p, 'CadSim', 'AllRow/Status', 'cadSim').innerText()));
  const raise = async (part, priority) => { await choose(p, 'Part', part); await choose(p, 'Priority', priority); await press(p, 'CadSim', 'RaiseRow/Raise', 'cadSim'); };
  for (let i = 0; i < 4; i++) { await raise(parts[i], pri[i]); await slotIs(p, i + 1, `${parts[i]}  -  ${pri[i]}  -  unacknowledged`.replace(/  /g, ' ')); }
  const f = await frameOf(p, 'cadview'); await until('four rows beside the model', async () => await f.evaluate(() => window.__cad.alarms().length) === 4);
  await raise('wrist1', 'High'); await until('a fifth refused', async () => /all 4 simulation slots/.test(await comp(p, 'CadSim', 'AllRow/Status', 'cadSim').innerText()));
  for (let n = 1; n <= 4; n++) { await press(p, 'CadSim', `Slot${n}/Ack`, 'cadSim'); await until(`slot ${n} acknowledged`, async () => (await L.call('cad.simSlots'))[n - 1].acked); }
  for (let n = 1; n <= 4; n++) { await press(p, 'CadSim', `Slot${n}/Clear`, 'cadSim'); await tagHolds(`CadSim/Sim${n}/Active`, false); await slotIs(p, n, 'free'); }
  await raise('base', 'High'); await raise('forearm', 'High');
  await until('both alarms standing', async () => (await L.call('cad.alarms')).filter(x => x.active).length === 2);
  await press(p, 'CadSim', 'AllRow/AckAll', 'cadSim'); await until('both acknowledged', async () => (await L.call('cad.simSlots')).filter(s => s.active && s.acked).length === 2);
  await press(p, 'CadSim', 'AllRow/ClearAll', 'cadSim'); await until('all clear', async () => !(await L.call('cad.simSlots')).some(s => s.active));
});

L.run('models', tests);
