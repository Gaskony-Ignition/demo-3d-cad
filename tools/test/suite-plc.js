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
  await bitsOff(); await L.setTags(OK); const p = await open(b, '/manual'); await comp(p, 'Manual', 'Banner/Sim/SimMt').click();
  await until('JOG to be enabled', () => comp(p, 'Manual', LIFT + 'JogUp').isEnabled()); return p;
};
// A press within a quarter of a second of a release does not start a jog: MachineDemo.jog.
const press = async (p, n) => { await comp(p, 'Manual', LIFT + n).hover(); await new Promise(r => setTimeout(r, 400)); await p.mouse.down(); await tagIs(BIT[n], true); };
const ended = async (what, ms = 4000) => { for (const n of Object.keys(BIT)) await until(`${n} cleared: ${what}`, async () => await tag(BIT[n]) === false, ms); };
const released = p => p.mouse.up().catch(() => {});

L.run('plc', [
  ['1.19.3 is set up and changed over to a PLC, and the counter counts', async () => {
    const v = (await json('admin?cmd=version')).version; if (v !== '1.19.3') throw new Error(`the gateway runs ${v}, not the published 1.19.3`);
    await L.call('setup.run'); await until('the simulator running', async () => await tag('Line/Running'), 20000);
    await inPlc(NAMES.map(t => [t, ...POINTED[t]])); await point(NAMES, t => POINTED[t][0]);
    const w = await writes(5); if (w.n < 5) throw new Error(`only ${w.n} writes counted while the simulator runs: the counter is no use`);
    const timer = `/usr/local/bin/ignition/data/projects/${L.PROJECT}/ignition/timer/CellSim/handleTimerEvent.py`;
    execFileSync('docker', ['exec', 'machinehmi-test', 'sed', '-i', '/sim.tick()/d', timer]);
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
    await comp(p, 'Setup', 'Body/Left/Install/Body/R/Reset').click(); await until('RESET DEMO refused', async () => /reset -> FAILED/.test(await comp(p, 'Setup', 'Body').innerText()));
    await comp(p, 'Setup', 'Body/Right/Faults/Body/FaultGuardOpen/B/Inj').click(); await p.locator('#popup-notDone').getByText('The simulation is off').waitFor();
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
    if (await field('GroupPallet/Row/FieldPalletW').isEnabled()) throw new Error('the pallet width can be edited'); if (!await field('GroupCase/Row/FieldCaseW').isEnabled()) throw new Error('the case width cannot be edited');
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
  ['jog ends after 30 s, whoever holds the button', async b => {
    const p = await manual(b); await press(p, 'JogUp'); const t = Date.now();
    await ended('held too long', 36000); if (Date.now() - t < 25000) throw new Error('it ended early'); await released(p);
  }],
  ['jog ends when its page is left, and when it is closed', async b => {
    let p = await manual(b); await press(p, 'JogUp'); await p.goto('about:blank'); await ended('the page was left');
    // A browser that dies says nothing to anybody.
    const own = await require('playwright').chromium.launch(); p = await manual(EDGE ? b : own); await press(p, 'JogDown');
    const cdp = await p.context().newCDPSession(p); cdp.send('Page.crash').catch(() => {}); await ended('the page crashed'); await own.close(); L.drop();
  }],
  ['a restart of the gateway writes nothing to the PLC', async () => {
    await L.leave(); await bitsOff(); await L.setTags(Object.fromEntries(NAMES.map(t => [plc(t), POINTED[t][1]])));
    execFileSync('docker', ['restart', 'machinehmi-test']); await until('the gateway back', async () => (await json('admin?cmd=version')).ok, 120000, 1000);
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
    await until('RESET DEMO to name it', async () => /reset -> OK; left alone, pointed elsewhere: .*Faults\/ConveyorJam/.test(await comp(p, 'Setup', 'Body').innerText()));
    await comp(p, 'Setup', 'Body/Right/Faults/Body/ClearAll').click(); await p.locator('#popup-notDone').getByText('Faults/ConveyorJam').waitFor();
    if (await tag(plc('Faults/ConveyorJam')) !== true) throw new Error('the PLC\'s fault was written');
  }],
]);
