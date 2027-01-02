// The demo on a real machine. A gateway with the published 1.19.3 is changed over as
// docs/REAL-DATA.md says: tags pointed at a PLC, Line/SimEnabled deleted, sim.tick() taken out of
// the timer script. The new version, whose import brings that script back, goes over it and RUN
// SETUP is pressed. From then on nothing of the demo may write to the PLC by itself.
//
//   tools/test/run.sh plc [<new zip>]    tools/test/run.sh plc-edge [<new zip>]
//
// The PLC is a folder of memory tags, MyPlc, which the demo's tags refer to. A write to such a tag
// arrives there and moves its timestamp if the value is another one. So the PLC holds values the
// simulator would not write to a healthy cell, running or stopped.
const { execFileSync } = require('child_process');
const L = require('./lib.js');
const panel = require('./panel.js');
const over = require('./over.js');
const { until, comp, open, tag, tagIs, rig, json } = L;
const EDGE = process.env.EDITION === 'edge';

// Tags the simulator writes on every tick, moving or stopped.
const POINTED = { 'Config/PalletW_mm': ['Int4', 1165], 'Config/Layers': ['Int4', 4], 'Robot/J1_deg': ['Float8', 12.5], 'Robot/Lift_mm': ['Float8', 333], 'Line/Running': ['Boolean', true], 'Safety/InterfacesOK': ['Boolean', false], 'Safety/AirPressure_kPa': ['Float8', 601],
  'Zones/Z1/State': ['String', 'From the PLC'], 'Zones/Z5/Fault': ['Boolean', true], 'Zones/Z8/Running': ['Boolean', true], 'Conveyor/C1_Run': ['Boolean', true], 'Conveyor/PE_Clear': ['Boolean', false] };
const plc = t => 'MyPlc/' + t.replace(/\//g, '_');
const NAMES = Object.keys(POINTED), PLC = NAMES.map(plc);
const point = async (names, type) => { for (const t of names) { const i = t.lastIndexOf('/');
  await rig({ configure: { parent: t.slice(0, i), tags: [{ name: t.slice(i + 1), tagType: 'AtomicTag', dataType: type(t), valueSource: 'reference', sourceTagPath: '[~]' + plc(t) }], policy: 'm' } }); } };
const inPlc = list => rig({ configure: { tags: [{ name: 'MyPlc', tagType: 'Folder', tags: list.map(([t, dataType, value]) => ({ name: plc(t).slice(6), tagType: 'AtomicTag', valueSource: 'memory', dataType, value })) }], policy: 'm' } });

// Writes that arrive at these tags in s seconds, looked at ten times a second.
async function writes(s, paths = PLC) {
  let last = (await rig({ stamps: paths })).result, n = 0; const which = new Set();
  for (const end = Date.now() + s * 1000; Date.now() < end; await new Promise(r => setTimeout(r, 100))) {
    const now = (await rig({ stamps: paths })).result;
    now.forEach((t, i) => { if (t !== last[i]) { n++; which.add(paths[i]); } }); last = now;
  }
  return { n, which: [...which].join(', ') };
}
const none = async (s, when) => { const w = await writes(s); if (w.n) throw new Error(`${w.n} writes to the PLC in ${s} s ${when}: ${w.which}`); };
const healthy = async () => { for (const t of NAMES) if (await tag(plc(t)) !== POINTED[t][1]) throw new Error(`${plc(t)} was ${POINTED[t][1]}, now ${await tag(plc(t))}`); };

// ---- Jog. The two bits as a PLC has them: a write arrives, and what the tag reads is another matter.
const BIT = { JogUp: 'MyPlc/JogUp', JogDown: 'MyPlc/JogDown' };
const READS = { 'still the old value': 'false', 'nothing, with bad quality': 'toInt("not a number")', 'what was written': '{source}' };
const jogReads = async getter => { for (const n of Object.keys(BIT)) await rig({ configure: { parent: 'Robot', tags: [{ name: n, tagType: 'AtomicTag', dataType: 'Boolean', valueSource: 'derived', sourceTagPath: '[~]' + BIT[n],
  deriveExpressionGetter: getter, deriveExpressionSetter: '{value}' }], policy: 'm' } }); };
const LIFT = 'Body/Mid/Lift/Body/Jogs/';
const OK = { 'Safety/EStopOK': true, 'Safety/GuardsClosed': true, 'Safety/AirPressureOK': true, [plc('Safety/InterfacesOK')]: true, 'Robot/MotorsOn': true, 'Robot/Homed': true, 'Robot/Healthy': true, 'Robot/Fault': false, 'Line/Mode': 'Manual' };
// Whatever an earlier test left on or locked is not this one's failure.
const bitsOff = async () => { await rig({ configure: { parent: 'MyPlc', tags: ['JogUp', 'JogDown'].map(name => ({ name, readOnly: false })) } }); await L.setTags({ [BIT.JogUp]: false, [BIT.JogDown]: false }); };
const manual = async b => {
  await bitsOff(); await L.setTags(OK); const p = await open(b, '/manual'); await jogReady(p); return p;
};
// Maintenance, and JOG live. A page is drawn with its buttons live for a moment before the gateway's first word on them comes, and
// a press in that moment is refused: so the page has to say that motion is permitted, and the button to stay live.
async function jogReady(p) {
  await comp(p, 'Manual', 'Banner/Sim/SimMt').click(); let live = 0;
  await until('JOG to be enabled, and to stay so', async () => { const on = /MAINTENANCE \(simulated\)/.test(await comp(p, 'Manual', 'Banner/V').innerText()) && /MOTION PERMITTED/.test(await comp(p, 'Manual', 'Footer/S').innerText()) && await comp(p, 'Manual', LIFT + 'JogUp').isEnabled();
    live = on ? live + 1 : 0; return live > 7; });
}
// A press within a quarter of a second of a release does not start a jog: MachineDemo.jog.
const press = async (p, n) => { await comp(p, 'Manual', LIFT + n).hover(); await new Promise(r => setTimeout(r, 400)); await p.mouse.down(); await started(n); };
// A press that starts nothing is reported with what the gateway said about it.
const started = n => tagIs(BIT[n], true).catch(e => { const log = execFileSync('bash', ['-c', `docker logs --since 40s ${L.GATEWAY} 2>&1 | grep -E 'MachineDemo|M\\.jog|M\\.plant|ClientSession|missing view' | tail -12 | cut -c40-330`], { encoding: 'utf8' }); throw new Error(`${e.message}; the gateway's log:\n${log}`); });
const rest = ms => new Promise(r => setTimeout(r, ms));
// A finger, as the browser's own touch input: what is a scroll or a cancelled touch is decided by the browser.
async function finger(p) {
  const c = await p.context().newCDPSession(p); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const send = (type, ...touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints }).catch(() => {}); let at;
  const f = { middle: async n => { const b = await comp(p, 'Manual', LIFT + n).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; },
    down: async n => { at = { ...await f.middle(n), id: 0 }; await send('touchStart', at); },
    press: async n => { await rest(400); await f.down(n); await started(n); },
    to: async (x, y) => { for (const k of [0.25, 0.5, 0.75, 1]) await send('touchMove', { x: at.x + (x - at.x) * k, y: at.y + (y - at.y) * k, id: 0 }); },
    second: q => send('touchStart', at, { ...q, id: 1 }), lift: () => send('touchEnd'), cancel: () => send('touchCancel') };
  return f;
}
const ended = async (what, ms = 4000) => { for (const n of Object.keys(BIT)) await until(`${n} cleared: ${what}`, async () => await tag(BIT[n]) === false, ms); };
const ended1 = (n, what, ms = 4000) => until(`${n} cleared: ${what}`, async () => await tag(BIT[n]) === false, ms);
// How many times the gateway has told this page to open the popup that says why: one that is open already is opened again unseen.
async function popups(p) {
  const c = await p.context().newCDPSession(p); let n = 0; await c.send('Network.enable');
  c.on('Network.webSocketFrameReceived', e => { const t = e.response.payloadData; if (process.env.FRAMES && /notDone/.test(t)) console.log(t.slice(0, 300)); n += (t.match(/"viewPath":"Machine\/NotDone"/g) || []).length; });
  return () => n;
}
// Another screen on Manual: a session of its own, or on Edge, which has only one, another tab.
async function second(b, p) {
  let t; if (EDGE) { [t] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(u => { window.open(u, '_blank', 'noopener'); }, L.url('/manual'))]); await t.setViewportSize({ width: 1366, height: 640 }); await L.settled(t); } else t = await L.open(b, '/manual');
  await jogReady(t); return t;
}
const released = p => p.mouse.up().catch(() => {});

L.run('plc', [
  ['1.19.3 is set up and changed over to a PLC, and the counter counts', async () => {
    const v = (await json('admin?cmd=version')).version; if (v !== '1.19.3') throw new Error(`the gateway runs ${v}, not the published 1.19.3`);
    await L.call('setup.run'); await until('the simulator running', async () => await tag('Line/Running'), 20000);
    await inPlc(NAMES.map(t => [t, ...POINTED[t]])); await point(NAMES, t => POINTED[t][0]);
    const w = await writes(5); if (w.n < 5) throw new Error(`only ${w.n} writes counted while the simulator runs: the counter is no use`);
    const timer = `/usr/local/bin/ignition/data/projects/${L.PROJECT}/ignition/timer/CellSim/handleTimerEvent.py`;
    execFileSync('docker', ['exec', L.GATEWAY, 'sed', '-i', '/sim.tick()/d', timer]);
    await rig({ deleteTags: ['Line/SimEnabled', 'Line/SimSpeed'], scan: true });
    await until('the PLC left alone', async () => !(await writes(2)).n, 30000);
    await L.setTags(Object.fromEntries(NAMES.map(t => [plc(t), POINTED[t][1]])));
  }],
  ['the new version goes over it: no write to the PLC', async b => {
    await over(b); await until('its tags back', async () => { await healthy(); return true; }, 60000, 500);
    await none(10, 'before RUN SETUP');
  }],
  ['RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off', async b => {
    const p = await open(b, '/setup'); await comp(p, 'Setup', 'Body/Left/Install/Body/R/Setup').click();
    await until('every row green', async () => { const c = (await json('admin?cmd=check')).check; if (!c.ok) throw new Error(c.items.filter(i => !i.ok).map(i => i.detail).join('; ')); return true; }, 60000, 1000);
    await none(30, 'after RUN SETUP'); await healthy(); await tagIs('Line/SimEnabled', false);
    for (const t of NAMES) if ((await rig({ configured: t })).result.valueSource !== 'reference') throw new Error(`${t} no longer reads from the PLC`);
  }],
  ['the buttons of the simulation refuse, and do not touch the PLC', async b => {
    const p = await open(b, '/setup'), before = (await rig({ stamps: PLC })).result.join();
    await comp(p, 'Setup', 'Body/Left/Install/Body/R/Reset').click(); await panel.answer(p, /^reset -> FAILED/);
    await comp(p, 'Setup', 'Body/Right/Faults/Body/FaultGuardOpen/B/Inj').click(); await p.locator('#popup-notDone').getByText('The simulation is off').waitFor();
    await comp(p, 'NotDone', 'Buttons/Close', 'notDone').click(); await p.locator('#popup-notDone').waitFor({ state: 'detached' });      // as a person does; on Edge the next page is the same one
    if ((await rig({ stamps: PLC })).result.join() !== before) throw new Error('a write arrived at the PLC');
  }],
  ['an operator button whose tag is pointed at the PLC writes there, once, with no popup', async b => {
    const t = 'Operator/LineStopped'; await inPlc([[t, 'Boolean', false]]); await point([t], () => 'Boolean');
    const p = await open(b, '/overview'); await comp(p, 'Overview', 'Body/Rail/LineBtns/StopLine').click(); await tagIs(plc(t), true);
    if (await p.locator('#popup-notDone').count()) throw new Error('it says it was not done');
  }],
  ['the machine\'s size, set by the PLC, is shown and not written', async b => {
    const p = await open(b, '/'), before = (await rig({ stamps: PLC })).result.join(), pop = p.locator('#popup-notDone');
    await comp(p, 'Cell3D', 'HeaderSlot/Header/GeomToggle').click(); const G = 'Body/GeomPanel/GeomBody/';
    await until('the drawer to say so', async () => /2 of the 15 tags are pointed at something else/.test(await comp(p, 'Cell3D', G + 'S').innerText()));
    const field = n => comp(p, 'Cell3D', G + n + '/V').locator('input').first();
    // Bound apart from the text above, so given the same two seconds as Setup's panel.
    await until('the pallet width closed to editing, and the case width open', async () => !await field('GroupPallet/Row/FieldPalletW').isEnabled() && await field('GroupCase/Row/FieldCaseW').isEnabled(), 2000);
    for (const n of ['Default', 'EuroTall', 'SmallDense']) { await comp(p, 'Cell3D', G + 'Presets/Preset' + n).click(); await pop.getByText('comes from somewhere else').waitFor();
      await comp(p, 'NotDone', 'Buttons/Close', 'notDone').click(); await pop.waitFor({ state: 'detached' }); }
    if (await tag('Config/CaseW_mm') !== 300) throw new Error('half of a preset was written');
    if ((await rig({ stamps: PLC })).result.join() !== before) throw new Error('a write arrived at the PLC');
  }],
  ...Object.entries(READS).map(([reads, getter]) => [`jog, on a tag that reads ${reads}: letting go clears the bit in the PLC`, async b => {
    await rig({ configure: { tags: [{ name: 'MyPlc', tagType: 'Folder', tags: Object.values(BIT).map(x => ({ name: x.slice(6), tagType: 'AtomicTag', valueSource: 'memory', dataType: 'Boolean', value: false })) }], policy: 'm' } });
    await jogReads(getter); const p = await manual(b);
    for (const n of Object.keys(BIT)) {
      await press(p, n); await released(p); await ended('let go');
      await press(p, n); await p.mouse.move(5, 5); await ended('slid off'); await released(p);
      // Shorter than any poll, and faster than the gateway takes them one by one.
      await comp(p, 'Manual', LIFT + n).hover();
      for (const ms of [20, 5, 60, 120, 0, 30, 90, 10, 250, 40, 0, 20]) { await p.mouse.down(); await new Promise(r => setTimeout(r, ms)); await p.mouse.up(); await new Promise(r => setTimeout(r, (ms * 7) % 90)); }
      await until('the short presses to be over', async () => { const s = (await rig({ stamps: Object.values(BIT) })).result.join(); await new Promise(r => setTimeout(r, 700)); return s === (await rig({ stamps: Object.values(BIT) })).result.join(); });
      await ended('twelve short presses');
    }
  }]),
  ['jog ends when a permissive or the mode goes while the button is held', async b => {
    await jogReads('false'); const p = await manual(b);
    for (const [what, off] of [['the guard opened', { 'Safety/GuardsClosed': false }], ['the line went to Auto', { 'Line/Mode': 'Auto' }]]) {
      await press(p, 'JogUp'); await L.setTags(off); await ended(what); await released(p); await L.setTags(OK); await until('JOG enabled again', () => comp(p, 'Manual', LIFT + 'JogUp').isEnabled());
      await ended(what + ', and it stays so');
    }
  }],
  ['a release the PLC refuses is said, and tried again until it is taken', async b => {
    const p = await manual(b), lock = on => rig({ configure: { parent: 'MyPlc', tags: [{ name: 'JogDown', readOnly: on }] } });
    await press(p, 'JogDown'); await lock(true); await released(p);
    await p.locator('#popup-notDone').getByText('could not be cleared').waitFor(); if (await tag(BIT.JogDown) !== true) throw new Error('the write was not refused: nothing was proved');
    await lock(false); await ended('tried again');
  }],
  ['a release the PLC refuses is not forgotten when the other direction is pressed', async b => {
    const p = await manual(b), lock = on => rig({ configure: { parent: 'MyPlc', tags: [{ name: 'JogDown', readOnly: on }] } }), pop = p.locator('#popup-notDone');
    const shut = async () => { await pop.getByText('could not be cleared').waitFor(); await comp(p, 'NotDone', 'Buttons/Close', 'notDone').click(); await pop.waitFor({ state: 'detached' }); };
    const told = await popups(p); await press(p, 'JogDown'); await lock(true); await released(p); await pop.waitFor(); await rest(1000); if (told() !== 1) throw new Error(`one release was reported ${told()} times`); await shut();
    await comp(p, 'Manual', LIFT + 'JogUp').hover(); await rest(400); await p.mouse.down(); await pop.getByText('could not be cleared').waitFor();
    if (await tag(BIT.JogUp) !== false) throw new Error('up was started while down could not be stopped');
    // The button is still held: it is not its release that clears the other bit.
    await lock(false); await ended('the refused one, tried again'); await released(p);
  }],
  ['a release whose write fails outright is tried again until it is taken', async b => {
    const p = await manual(b); await press(p, 'JogUp'); await rig({ jogWritesFail: true });
    try { await released(p); await p.locator('#popup-notDone').getByText('could not be cleared').waitFor(); if (await tag(BIT.JogUp) !== true) throw new Error('the write did not fail: nothing was proved'); }
    finally { await rig({ jogWritesFail: false }); }
    await ended('tried again');
  }],
  ['a press that the gateway gets to after its own release starts nothing', async () => {
    await bitsOff(); await L.setTags(OK);
    if ((await rig({ jogOvertaken: 2100, bit: BIT.JogUp })).result !== true) throw new Error('a press after the release did not start: nothing is proved');
    await ended('the proof'); if ((await rig({ jogOvertaken: 1000, released: 33000, bit: BIT.JogUp })).result !== true) throw new Error('the first press on a page that was loaded again was not taken'); await ended('the page loaded again');
    if ((await rig({ jogOvertaken: 1900, bit: BIT.JogUp })).result !== false) throw new Error('a press from before the release started a jog');
  }],
  ['a page that is loaded again takes the first press', async b => {
    const p = await manual(b); for (let i = 0; i < 2; i++) { await rest(4000); await press(p, 'JogUp'); await released(p); await ended('let go'); await p.reload(); await L.settled(p); await jogReady(p); await press(p, 'JogUp'); await released(p); await ended('let go after the reload'); }
  }],
  ...Object.entries({ 'still the old value': READS['still the old value'], 'what was written': READS['what was written'] }).map(([reads, getter]) => [`a gateway killed during a jog ends it when it starts, on a tag that reads ${reads}, and leaves the other bit alone`, async b => {
    await jogReads(getter);
    for (const n of Object.keys(BIT)) {
      const other = n === 'JogUp' ? 'JogDown' : 'JogUp', p = await manual(b); await press(p, n);
      // Somebody else's: not this demo's to clear.
      await L.setTags({ [BIT[other]]: true }); await rest(2000); await L.kill(p); await ended1(n, 'the gateway was killed'); await rest(4000);
      if (await tag(BIT[other]) !== true) throw new Error(`${other}, which something else had set, was cleared`); if (await tag(BIT[n])) throw new Error(n + ' came back');
      await bitsOff(); const q = await manual(b); await press(q, n); await released(q); await ended('the next jog');
    }
  }]),
  ['a gateway killed during a jog ends it as soon as the PLC takes the write', async b => {
    const p = await manual(b), lock = on => rig({ configure: { parent: 'MyPlc', tags: [{ name: 'JogDown', readOnly: on }] } });
    await press(p, 'JogDown'); await lock(true); await rest(2000); await L.kill(p); await rest(5000); if (await tag(BIT.JogDown) !== true) throw new Error('the write was not refused: nothing was proved');
    const own = await require('playwright').chromium.launch(), q = await L.open(own, '/manual');
    try {
      await jogReady(q);
      await comp(q, 'Manual', LIFT + 'JogUp').hover(); await rest(400); await q.mouse.down(); await q.locator('#popup-notDone').getByText('has not been cleared yet').waitFor(); if (await tag(BIT.JogUp)) throw new Error('up was started while down was still on');
      await lock(false); await ended('the PLC takes writes again'); await released(q);
    } finally { await lock(false); await own.close(); L.drop(); }
  }],
  ['a gateway killed with no jog under way leaves the bits alone', async b => {
    const p = await manual(b); await press(p, 'JogUp'); await released(p); await ended('let go'); await L.setTags({ [BIT.JogUp]: true, [BIT.JogDown]: true }); await rest(2000);
    await L.kill(p); await rest(5000); const now = await L.tags(Object.values(BIT)); if (now.join() !== 'true,true') throw new Error(`the bits something else had set are ${now}`); await bitsOff();
  }],
  ['two screens: while one holds a jog the other starts none, is told why, and stops nothing', async b => {
    const a = await manual(b), c = await second(b, a), pop = c.locator('#popup-notDone');
    for (const mine of Object.keys(BIT)) for (const theirs of Object.keys(BIT)) {
      const when = `${mine} held, ${theirs} pressed on the other screen`, want = Object.keys(BIT).map(n => n === mine).join(); await press(a, mine);
      const same = async what => { const now = (await L.tags(Object.values(BIT))).join(); if (now !== want) throw new Error(`${when}, ${what}: the bits are ${now}`); };
      const before = (await rig({ stamps: Object.values(BIT) })).result.join();
      await comp(c, 'Manual', LIFT + theirs).hover(); await rest(400); await c.mouse.down(); await pop.getByText('Another screen is jogging').waitFor(); await same('held'); await c.mouse.up(); await rest(700); await same('let go');
      if ((await rig({ stamps: Object.values(BIT) })).result.join() !== before) throw new Error(when + ': the bits were written');
      await comp(c, 'NotDone', 'Buttons/Close', 'notDone').click(); await pop.waitFor({ state: 'detached' }); await released(a); await ended('let go');
      await press(c, theirs); await released(c); await ended('the other screen, once it was free');
    }
    await c.close();
  }],
  ['two screens pressed in the same instant: one jog, one told', async b => {
    const a = await manual(b), c = await second(b, a), pops = [a, c].map(p => p.locator('#popup-notDone'));
    for (let i = 0; i < 8; i++) {
      const [x, y] = [['JogUp', 'JogDown'], ['JogDown', 'JogUp'], ['JogUp', 'JogUp'], ['JogDown', 'JogDown']][i % 4];
      await comp(a, 'Manual', LIFT + x).hover(); await comp(c, 'Manual', LIFT + y).hover(); await rest(500); await Promise.all([a.mouse.down(), c.mouse.down()]);
      await until('one of them told', async () => (await Promise.all(pops.map(q => q.isVisible()))).some(Boolean)); await rest(300);
      const on = (await L.tags(Object.values(BIT))).filter(Boolean).length, told = (await Promise.all(pops.map(q => q.isVisible()))).filter(Boolean).length;
      if (on !== 1 || told !== 1) throw new Error(`${x} and ${y} at once: ${on} bits on, ${told} screens told`);
      await Promise.all([released(a), released(c)]); await ended('both let go');
      for (const [k, p] of [a, c].entries()) if (await pops[k].isVisible()) { await comp(p, 'NotDone', 'Buttons/Close', 'notDone').click(); await pops[k].waitFor({ state: 'detached' }); }
    }
    await c.close();
  }],
  ['a jog held while the gateway stands still ends as soon as it goes on', async b => {
    const p = await manual(b); L.expectError(/./); await press(p, 'JogUp'); execFileSync('docker', ['pause', L.GATEWAY]);
    try { await rest(35000); } finally { execFileSync('docker', ['unpause', L.GATEWAY]); }
    await ended('the gateway went on', 4000); await released(p);
  }],
  ['a jog whose page no longer gets through to the gateway ends by itself', async b => {
    const p = await manual(b); L.expectError(/./); await press(p, 'JogDown'); const t = Date.now();
    // The connection stays open and nothing more arrives on it, the release included.
    await p.evaluate(() => { WebSocket.prototype.send = () => {}; }); await released(p); await ended('nothing arrives', 36000); console.log(`      after ${((Date.now() - t) / 1000).toFixed(0)} s`);
  }],
  ['the mouse passing over JOG, and its other buttons, write nothing', async b => {
    const p = await manual(b), j = n => comp(p, 'Manual', LIFT + n);
    // Another session's jog is under way.
    await L.setTags({ [BIT.JogUp]: true }); const before = (await rig({ stamps: Object.values(BIT) })).result.join();
    const same = async what => { await rest(700); const now = await L.tags(Object.values(BIT)); if (now.join() !== 'true,false' || (await rig({ stamps: Object.values(BIT) })).result.join() !== before) throw new Error(`${what}: the bits are ${now}, and were written`); };
    for (let i = 0; i < 3; i++) for (const n of Object.keys(BIT)) { await j(n).hover(); await rest(60); await p.mouse.move(5, 5); } await same('the mouse passed over');
    for (const button of ['right', 'middle']) for (const n of Object.keys(BIT)) { await j(n).hover(); await rest(400); await p.mouse.down({ button }); await same(`the ${button} button on ${n}`); await p.mouse.up({ button }); await same(`the ${button} button let go on ${n}`); }
    await bitsOff();
  }],
  ['a second mouse button ends a jog, and so does letting go of the first', async b => {
    const p = await manual(b); await press(p, 'JogUp'); await p.mouse.down({ button: 'right' }); await ended('the right button as well');
    await p.mouse.up({ button: 'right' }); await rest(600); if (await tag(BIT.JogUp)) throw new Error('it started again'); await released(p);
  }],
  ['jog by finger: held it goes on, lifted it ends', async b => {
    const p = await manual(b), f = await finger(p);
    for (const n of Object.keys(BIT)) { await f.press(n); await rest(3000); if (await tag(BIT[n]) !== true) throw new Error(n + ' ended by itself'); await f.lift(); await ended('lifted');
      await rest(700); if (await tag(BIT[n])) throw new Error(n + ' started again by itself'); }
  }],
  ['jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled', async b => {
    const p = await manual(b), f = await finger(p);
    for (const n of Object.keys(BIT)) {
      const other = n === 'JogUp' ? 'JogDown' : 'JogUp', at = await f.middle(n);
      for (const [what, act] of [['slid off upwards', () => f.to(at.x, at.y - 70)], ['slid off onto the other button', async () => { const o = await f.middle(other); await f.to(o.x, o.y); }],
        ['a second finger on the other button', async () => f.second(await f.middle(other))], ['a second finger on the same button', () => f.second({ x: at.x + 60, y: at.y })], ['a second finger elsewhere', () => f.second({ x: 200, y: 400 })],
        ['the touch cancelled', () => f.cancel()]]) {
        await f.press(n); await act(); await ended(`${n}, ${what}`); await rest(600); if ((await L.tags(Object.values(BIT))).some(Boolean)) throw new Error(`${n}, ${what}: a jog started again`); await f.lift(); await rest(500);
      }
    }
  }],
  ['a finger on a greyed-out JOG starts nothing', async b => {
    const p = await manual(b), f = await finger(p); await L.setTags({ 'Safety/GuardsClosed': false }); await until('JOG to be greyed out', () => comp(p, 'Manual', LIFT + 'JogUp').isDisabled());
    for (const n of Object.keys(BIT)) { await f.down(n); await rest(1000); if (await tag(BIT[n])) throw new Error(n + ' started with the guard open'); await f.lift(); await rest(300); }
    await L.setTags(OK);
  }],
  ['jog by finger ends when the browser dies under it', async b => {
    const own = await require('playwright').chromium.launch(), p = await manual(EDGE ? b : own);
    try { const f = await finger(p); await f.press('JogUp'); const cdp = await p.context().newCDPSession(p); cdp.send('Page.crash').catch(() => {}); await ended('the page crashed'); } finally { await own.close(); L.drop(); }
  }],
  ['jog ends after 30 s, whoever holds the button', async b => {
    const p = await manual(b); await press(p, 'JogUp'); const t = Date.now();
    await ended('held too long', 36000); if (Date.now() - t < 25000) throw new Error('it ended early'); await released(p);
  }],
  ['jog ends when its page is loaded again, with the button held or the release lost on the way', async b => {
    for (let i = 0; i < 4; i++) {
      const p = await manual(b); await press(p, 'JogUp');
      // The page comes back under the same id, sooner than the gateway looks for a page that is gone.
      await p.evaluate(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (d) { if (!/onPointer|onMouse/.test(d)) send.call(this, d); }; });
      await p.reload({ waitUntil: 'commit' }); await ended('the page was loaded again', 4000); await released(p); await L.settled(p);
    }
  }],
  ['jog ends when its page is left, and when it is closed', async b => {
    let p = await manual(b); await press(p, 'JogUp'); await p.goto('about:blank'); await ended('the page was left');
    // A browser that dies says nothing to anybody.
    const own = await require('playwright').chromium.launch(); p = await manual(EDGE ? b : own);
    try { await press(p, 'JogDown'); const cdp = await p.context().newCDPSession(p); cdp.send('Page.crash').catch(() => {}); await ended('the page crashed'); } finally { await own.close(); L.drop(); }
  }],
  ['a restart of the gateway writes nothing to the PLC', async () => {
    await L.leave(); await bitsOff(); await L.setTags(Object.fromEntries(NAMES.map(t => [plc(t), POINTED[t][1]])));
    execFileSync('docker', ['restart', L.GATEWAY]); await until('the gateway back', async () => (await json('admin?cmd=version')).ok, 120000, 1000);
    await until('its tags back', async () => { await healthy(); return true; }, 60000, 500); await none(15, 'after a restart'); await healthy();
    for (const x of Object.values(BIT)) if (await tag(x) !== false) throw new Error(x + ' is on');
  }],
  ['even with the simulation switched on, what is pointed at the PLC is left alone', async b => {
    await L.setTags({ 'Line/Mode': 'Auto', 'Line/SimEnabled': true, [plc('Operator/LineStopped')]: false }); await until('the rest moving', async () => (await writes(1, ['Robot/J2_deg'])).n > 0, 20000);
    await none(10, 'with the simulation on'); await healthy();
    // The demo's own reset and clear say what they left alone.
    await point(['Faults/ConveyorJam'], () => 'Boolean').catch(() => {}); await inPlc([['Faults/ConveyorJam', 'Boolean', true]]); await point(['Faults/ConveyorJam'], () => 'Boolean');
    const r = await L.call('api.reset'); if (r.cleared.includes('ConveyorJam') || !r.leftAlone.includes('Faults/ConveyorJam')) throw new Error('reset says it cleared the PLC\'s fault: ' + JSON.stringify(r));
    const p = await open(b, '/setup'); await comp(p, 'Setup', 'Body/Left/Install/Body/R/Reset').click();
    await panel.answer(p, /^reset -> OK; left alone, pointed elsewhere: .*Faults\/ConveyorJam/);
    await comp(p, 'Setup', 'Body/Right/Faults/Body/ClearAll').click(); await p.locator('#popup-notDone').getByText('Faults/ConveyorJam').waitFor();
    if (await tag(plc('Faults/ConveyorJam')) !== true) throw new Error('the PLC\'s fault was written');
  }],
]);
