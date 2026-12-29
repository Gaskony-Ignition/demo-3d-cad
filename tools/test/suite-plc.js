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

// Tags the simulator writes on every tick, moving or stopped.
const POINTED = { 'Robot/J1_deg': ['Float8', 12.5], 'Robot/Lift_mm': ['Float8', 333], 'Line/Running': ['Boolean', true], 'Safety/InterfacesOK': ['Boolean', false], 'Safety/AirPressure_kPa': ['Float8', 601],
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
  ['even with the simulation switched on, what is pointed at the PLC is left alone', async () => {
    await L.setTags({ 'Line/SimEnabled': true, [plc('Operator/LineStopped')]: false }); await until('the rest moving', async () => (await writes(1, ['Robot/J2_deg'])).n > 0, 20000);
    await none(10, 'with the simulation on'); await healthy();
  }],
]);
