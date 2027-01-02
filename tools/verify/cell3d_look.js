// The 3D cell's own drawing, on the real page: standard and HD, dark and light, at
// 1366x640 and 1920x1080.
//
//   labels    every label is readable (11 px or more), inside the window, clear of
//             the cards and of the other labels, from the Overview and Robot cameras
//   scroll    the page and everything on it fits: nothing scrolls
//   errors    nothing in the browser console
//   scenery   racking, fence caps, floor paint, hoses and ring are there, on the
//             screen from the Overview camera; the racking steps aside when it
//             would stand between the camera and the cell
//   views     no fence between a close camera and what it is for; the Robot camera has the
//             whole mast and all of station 1, clear of the cards
//   paint     the yellow lines on the floor are the same yellow in standard and HD
//   arm       the wrist is drawn where the simulator solves it, so a case rides
//             level with the belt it came from and the layer it goes to
//
//   node tools/verify/cell3d_look.js <gateway-url> [--quality=sd|hd]
const { chromium } = require('playwright');
const { until, painting, unpainted } = require('./ready.js');

const BASE = process.argv.slice(2).find(a => !a.startsWith('--')) || process.env.GW_URL;
if (!BASE) { console.error('give the gateway URL as the first argument, or set $GW_URL'); process.exit(2); }
const PROJECT = process.env.MHD_PROJECT || 'Machine_HMI_Demo';
const ONE = (process.argv.find(a => a.startsWith('--quality=')) || '').slice(10);
const bad = [];
let checks = 0;
const check = (ok, what) => { checks++; if (!ok) bad.push(what); };

async function look(browser, quality, theme, [w, h]) {
  const at = `${quality} ${theme} ${w}x${h}`;
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  // One known pose, held: a set of cases on its way across, clear of both stations.
  const pose = { j1: 80, j2: 35, j3: -70, j4: 0, lift: 700 };
  await p.route(/admin\?cmd=state/, async r => {
    const a = await r.fetch(), j = await a.json();
    Object.assign(j.robot, pose, { state: 'Picking', grip: true, vac: -66, fault: false, faultText: '' });
    for (const k of Object.keys(j.faults)) j.faults[k] = false;
    j.quality = { ok: true, stale: false, bad: [], worst: '' };
    j.pallets.forEach((d, i) => Object.assign(d, { present: true, cases: 27 + 6 * i, layer: 2, complete: false }));
    await r.fulfill({ response: a, json: j });
  });
  await unpainted(p);          // what is looked at first is where things are; it is painted at the end
  await p.goto(`${BASE}/system/webdev/${PROJECT}/cell3d?theme=${theme}&camera=overview&quality=${quality}`);
  await p.waitForFunction(() => window.__cellScene && document.getElementById('statepill').textContent.length > 1, null, { timeout: 60000 });
  check(await p.evaluate(() => !!window.THREE_HD) === (quality === 'hd'), `${at}: the page is not in ${quality}`);

  // At rest when nothing moved over ten frames that the page did draw, and 400 ms. Time alone does not say it: a page
  // that stands still for half a second on a busy machine has a camera that seems to.
  const rest = () => until('the arm and the camera to rest', () => p.evaluate(async () => {
    const at = () => { const v = new THREE.Vector3(); window.__cellScene.getObjectByName('Wrist').getWorldPosition(v);
      return [...v.toArray(), ...window.__cellCamera.position.toArray()].map(x => x.toFixed(3)).join(); };
    const first = at(), t = performance.now();
    for (let i = 0; i < 10 || performance.now() - t < 400; i++) { await new Promise(done => requestAnimationFrame(done)); if (at() !== first) return false; }
    return true; }), 90000, 100);

  const over = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
  for (const camera of ['Overview', 'Robot']) {
    await p.getByRole('button', { name: camera, exact: true }).click();
    await rest();
    const r = await p.evaluate(() => {
      const box = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
      const shown = e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
      const scrolls = [...document.querySelectorAll('*')].filter(e => { const c = getComputedStyle(e);
        return /(auto|scroll)/.test(c.overflowY + c.overflowX) && (e.scrollHeight > e.clientHeight || e.scrollWidth > e.clientWidth); }).map(e => e.id || e.className || e.tagName);
      return { labels: [...document.querySelectorAll('.tag3d')].map(e => ({ id: e.id, shown: shown(e), px: parseFloat(getComputedStyle(e).fontSize), text: e.textContent, box: box(e) })),
        cards: [...document.querySelectorAll('.hud.card, #cams, #link, #wm')].filter(shown).map(e => ({ id: e.id, box: box(e) })),
        page: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth, scrolls };
    });
    const need = camera === 'Overview' ? ['lbl-grip', 'lbl-st1', 'lbl-st2', 'lbl-conv'] : ['lbl-grip', 'lbl-st1', 'lbl-st2'];
    for (const id of need) check(r.labels.find(l => l.id === id).shown, `${at} ${camera}: label ${id} is hidden`);
    const on = r.labels.filter(l => l.shown);
    on.forEach((l, i) => {
      check(l.px >= 11, `${at} ${camera}: label ${l.id} is ${l.px} px`);
      check(l.box.l >= 0 && l.box.t >= 0 && l.box.r <= w && l.box.b <= h, `${at} ${camera}: label ${l.id} runs off the window`);
      for (const c of r.cards) check(!over(l.box, c.box), `${at} ${camera}: label ${l.id} is under ${c.id}`);
      for (const m of on.slice(i + 1)) check(!over(l.box, m.box), `${at} ${camera}: labels ${l.id} and ${m.id} overlap`);
    });
    check(!r.page, `${at} ${camera}: the page scrolls`); check(!r.scrolls.length, `${at} ${camera}: scroll bars on ${r.scrolls}`);
  }

  // BASE_Y, L1 and L2 of MachineDemo.sim: the height it solves the wrist to.
  const s = await p.evaluate(q => {
    const v = new THREE.Vector3(), d = Math.PI / 180, sc = window.__cellScene;
    sc.getObjectByName('Wrist').getWorldPosition(v);
    const named = n => { const out = []; sc.traverse(o => { if (o.name === n) out.push(o); }); return out; };
    const tall = named('heldCase').concat(sc.getObjectByName('heldCase.0') || []);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(sc.getObjectByName('Gripper').getWorldQuaternion(new THREE.Quaternion()));
    const yellow = []; sc.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === 0xf2b705) yellow.push(o); });
    const hoses = []; sc.traverse(o => { if (/^(upperArm|foreArm)$/.test(o.name)) hoses.push(o.children.length); });
    const seen = o => { if (!o) return false; const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()).project(window.__cellCamera); return Math.abs(c.x) < 1.2 && Math.abs(c.y) < 1.5 && c.z < 1; };
    return { y: v.y, want: 0.34 + q.lift / 1000 + 1.35 * Math.sin(q.j2 * d) + 1.15 * Math.sin((q.j2 + q.j3) * d), level: up.y, held: tall.length,
      racking: !!sc.getObjectByName('lookRacking') && sc.getObjectByName('lookRacking').visible, yellow: yellow.filter(o => o.visible).length, ring: !!sc.getObjectByName('statusRing'), hoses, seen: seen(sc.getObjectByName('statusRing')) };
  }, pose);
  check(Math.abs(s.y - s.want) < 0.01, `${at}: the wrist is drawn at ${s.y.toFixed(3)} m, the simulator has it at ${s.want.toFixed(3)}`);
  check(s.level > 0.9999, `${at}: the gripper hangs crooked`);
  check(s.racking, `${at}: no racking`); check(s.ring && s.seen, `${at}: no status ring in view`);
  // Caps on each of the runs of fence, two stations outlined, one keep-clear line, the racking's guards.
  check(s.yellow >= 8, `${at}: ${s.yellow} yellow parts (fence caps and floor paint), wanted 8 or more`);
  check(s.hoses.length === 2 && s.hoses.every(n => n >= 1), `${at}: the arm has no hoses`);

  // From close up, nothing of the guarding stands in front of what the camera is for: rays to a grid of points on it.
  for (const [camera, name] of [['Pallet 1', 'Station1'], ['Pallet 2', 'Station2'], ['Infeed', 'InfeedConveyor'], ['Robot', 'Robot']]) {
    await p.getByRole('button', { name: camera, exact: true }).click(); await rest();
    const r = await p.evaluate(n => {
      const sc = window.__cellScene, cam = window.__cellCamera, fence = [], box = new THREE.Box3().setFromObject(sc.getObjectByName(n));
      sc.traverse(o => { if (/^fenceRun/.test(o.name)) o.traverseVisible(m => { if (m.isMesh && m.name === 'look') fence.push(m); }); });
      // The infeed goes out through the guarding; what counts is the part of it inside.
      const yard = new THREE.Box3(); sc.traverse(o => { if (/^fenceRun/.test(o.name)) yard.expandByObject(o); }); box.intersect(yard.expandByScalar(-0.15));
      const ray = new THREE.Raycaster(); let hit = 0;
      for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) for (let k = 0; k <= 4; k++) {
        const to = new THREE.Vector3(i / 20, j / 20, k / 4).multiply(box.getSize(new THREE.Vector3())).add(box.min), far = to.distanceTo(cam.position);
        ray.set(cam.position, to.sub(cam.position).normalize()); ray.far = far; if (fence.some(m => ray.intersectObject(m, false).length)) hit++; }
      let all = 0; sc.traverse(o => { if (/^fenceRun/.test(o.name)) all++; });
      // Where things are on the page, as the box round their corners.
      const on = b => { const q = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 };
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const v = new THREE.Vector3(x, y, z).project(cam), X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight;
          q.l = Math.min(q.l, X); q.r = Math.max(q.r, X); q.t = Math.min(q.t, Y); q.b = Math.max(q.b, Y); } return q; };
      const card = id => { const c = document.getElementById(id).getBoundingClientRect(); return { l: c.left, t: c.top, r: c.right, b: c.bottom }; };
      return { hit, all, mast: on(new THREE.Box3().setFromObject(sc.getObjectByName('column'))), station: on(new THREE.Box3().setFromObject(sc.getObjectByName('Station1'))), card: card('pallets'), pill: card('wm') };
    }, name);
    check(r.all > 3, `${at} ${camera}: no guarding found, so nothing was proved`);
    check(!r.hit, `${at} ${camera}: the fence is in front of ${r.hit} of 2205 points on ${name}`);
    if (camera !== 'Robot') continue;
    check(r.mast.t >= r.pill.b, `${at} Robot: the top of the mast is at ${r.mast.t.toFixed(0)} px, under the line of text that ends at ${r.pill.b.toFixed(0)}`);
    check(r.station.l >= 0 && r.station.b <= h && !over(r.station, r.card), `${at} Robot: station 1 (${Object.values(r.station).map(Math.round)}) is not clear of the PALLET BUILD card (${Object.values(r.card).map(Math.round)})`);
  }

  // Round to the far side: the racking must not stand in the way.
  await p.getByRole('button', { name: 'Overview', exact: true }).click(); await rest();
  await p.mouse.move(w * 0.45, h * 0.6); await p.mouse.down(); await p.mouse.move(w * 0.45 + 500, h * 0.6, { steps: 4 }); await p.mouse.up(); await rest();
  const back = await p.evaluate(() => ({ x: window.__cellCamera.position.x, shown: (window.__cellScene.getObjectByName('lookRacking') || {}).visible }));
  check(back.x < -5.2 && !back.shown, `${at}: from behind (x ${back.x.toFixed(1)}) the racking is ${back.shown ? 'in the way' : 'gone'}`);
  // Painted again, from here, before the console is read.
  await painting(p, true);
  await p.evaluate(() => new Promise(done => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
  check(!errors.length, `${at}: ${errors.slice(0, 3).join(' | ')}`);
  await p.unrouteAll({ behavior: 'ignoreErrors' });
  await p.close();
}

// The floor paint, as drawn: the middle one of all yellow pixels round Station 2. Without the fence, whose mesh is in front of it.
async function paint(browser, quality) {
  const p = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  await p.goto(`${BASE}/system/webdev/${PROJECT}/cell3d?theme=dark-cool&camera=pallet2&hud=0&quality=${quality}`);
  await p.waitForFunction(() => window.__cellScene && window.__cellScene.getObjectByName('lookFloor'), null, { timeout: 60000 });
  const yellow = async () => {
    await p.evaluate(async () => { window.__cellScene.traverse(o => { if (/^fenceRun/.test(o.name)) o.visible = false; });
      for (let i = 0; i < 3; i++) await new Promise(done => requestAnimationFrame(done)); });
    return p.evaluate(async src => { const img = new Image(); img.src = 'data:image/png;base64,' + src; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, seen = [];
      for (let i = 0; i < d.length; i += 4) { const [r, gr, b] = [d[i], d[i + 1], d[i + 2]], hue = 60 * (gr - b) / (r - b || 1);
        if (r > 120 && r > gr && gr > b && r > b * 1.35 && hue > 38 && hue < 56) seen.push({ sum: r + gr + b, hue, sat: (r - b) / r, rgb: [r, gr, b].join() }); }
      seen.sort((a, b) => a.sum - b.sum); return { n: seen.length, ...seen[seen.length >> 1] }; }, (await p.screenshot({ timeout: 120000 })).toString('base64'));
  };
  const y = await until('the paint to be drawn', async () => { const x = await yellow(); return x.n > 1000 && x; }, 60000).catch(() => null);
  if (!y) { check(false, `${quality}: no floor paint in view`); return p.close(); }
  // Standard is 45 degrees and 0.76. Lit by the room as well it is 49 and 0.46: a pale lemon.
  check(y.hue > 40 && y.hue < 50 && y.sat > 0.6, `${quality}: the floor paint is drawn ${y.rgb}: hue ${y.hue.toFixed(0)}, saturation ${y.sat.toFixed(2)}, wanted 40 to 50 and over 0.6`);
  await p.close();
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const q of ONE ? [ONE] : ['sd', 'hd'])
    for (const size of [[1366, 640], [1920, 1080]])
      await Promise.all(['dark-cool', 'light-cool'].map(theme => look(browser, q, theme, size)));
  for (const q of ONE ? [ONE] : ['sd', 'hd']) await paint(browser, q);
  await browser.close();
  for (const b of bad) console.log(b);
  console.log(bad.length ? `cell3d-look: ${bad.length} of ${checks} checks failed` : `cell3d-look: ${checks} checks passed`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('cell3d-look: ' + e.message); process.exit(1); });
