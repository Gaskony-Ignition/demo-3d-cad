// Every button on the Overview, Manual, Alarms and Setup pages that acts on the cell,
// pressed on the real page and checked where the press lands: the tag, the alarm or
// the journal. "Holds" means the value outlasted two more
// ticks of the simulator, which writes most of these tags itself.
//
//   node tools/test/suite-operator.js http://localhost:8588
const { execFileSync } = require('child_process');
const L = require('./lib.js');
const panel = require('./panel.js');
const { acknowledgeAll } = require('../verify/ready.js');
const { until, tagIs, tagHolds, tag, call, comp, open, fresh } = L;

const press = (p, view, name, popup) => comp(p, view, name, popup).click();
const text = async (p, view, name, popup) => (await comp(p, view, name, popup).innerText()).trim();
const textIs = (p, view, name, want, popup) => until(`${name} to say ${want}`, async () => {
  const t = await text(p, view, name, popup); if (!t.includes(want)) throw new Error(`it says "${t}"`); return true; });
const enabled = (p, view, name) => until(`${name} to be enabled`, () => comp(p, view, name).isEnabled());

const tests = [];
const test = (name, fn) => tests.push([name, async b => { await fresh(); await fn(b); }]);

// ---- Overview --------------------------------------------------------------
test('STOP LINE and START LINE', async b => {
  const p = await open(b, '/overview');
  await press(p, 'Overview', 'Body/Rail/LineBtns/StopLine');
  await tagHolds('Line/Running', false);
  await textIs(p, 'Overview', 'TopBar/Chips/Run', 'LINE STOPPED');
  await press(p, 'Overview', 'Body/Rail/LineBtns/StartLine');
  await tagIs('Operator/LineStopped', false);
  await until('the robot at work', async () => ['Picking', 'Placing'].includes(await tag('Robot/State')));
  await textIs(p, 'Overview', 'TopBar/Chips/Run', 'LINE RUNNING');
});
test('START LINE takes the line back from Manual', async b => {
  const p = await open(b, '/overview');
  await L.setTags({ 'Line/Mode': 'Manual' }); await tagHolds('Line/Running', false);
  await press(p, 'Overview', 'Body/Rail/LineBtns/StartLine');
  await tagIs('Line/Mode', 'Auto'); await tagIs('Line/Running', true);
});
test('zone STOP and START, all eight', async b => {
  const p = await open(b, '/overview');
  for (let z = 1; z <= 8; z++) await press(p, 'Overview', `Body/Rail/Zones/CardZ${z}/Btns/Stop`);
  for (let z = 1; z <= 8; z++) { await tagHolds(`Zones/Z${z}/State`, 'Stopped'); await tagIs(`Zones/Z${z}/Running`, false); }
  await tagHolds('Conveyor/C1_Run', false);                      // zone 8 is the infeed
  await tagIs('Robot/State', 'Idle', 30000);                     // zone 1 finishes its cycle, then waits
  for (let z = 1; z <= 8; z++) await press(p, 'Overview', `Body/Rail/Zones/CardZ${z}/Btns/Start`);
  for (let z = 1; z <= 8; z++) await until(`zone ${z} let go`, async () => await tag(`Zones/Z${z}/State`) !== 'Stopped');
  await tagIs('Conveyor/C1_Run', true); await tagIs('Zones/Z6/Running', true);
  await until('the robot at work', async () => ['Picking', 'Placing'].includes(await tag('Robot/State')));
});
// ---- Manual ----------------------------------------------------------------
const LIFT = 'Body/Mid/Lift/Body/', SERVICE = 'Body/Mid/Service/Body/', GRIP = 'Body/Left/Gripper/Body/', ST = 'Body/Right/Stations/Body/';
async function manual(b) {
  const p = await open(b, '/manual');
  await press(p, 'Manual', 'Banner/Sim/SimMt'); await enabled(p, 'Manual', SERVICE + 'R2/TakeManual');
  await press(p, 'Manual', SERVICE + 'R2/TakeManual');
  await tagHolds('Line/Mode', 'Manual'); await tagHolds('Line/Running', false);
  await textIs(p, 'Manual', 'Footer/S', 'MOTION PERMITTED');
  return p;
}
test('access: operator is read-only, maintenance is live, own role', async b => {
  const p = await open(b, '/manual');
  await L.setTags({ 'Line/Mode': 'Manual' });
  const live = [LIFT + 'Jogs/JogUp', SERVICE + 'R1/Home', GRIP + 'R1/CupsDn', ST + 'S1/E1'];
  await press(p, 'Manual', 'Banner/Sim/SimMt'); for (const c of live) await enabled(p, 'Manual', c);
  await press(p, 'Manual', 'Banner/Sim/SimOp'); await textIs(p, 'Manual', 'Banner/V', 'OPERATOR (simulated)');
  for (const c of live) await until(c + ' off', () => comp(p, 'Manual', c).isDisabled());
  await press(p, 'Manual', 'Banner/Sim/SimReal'); await until('own role', async () => !(await text(p, 'Manual', 'Banner/V')).includes('simulated'));
});
test('TAKE MANUAL stops the pattern and BACK TO AUTO resumes it', async b => {
  const p = await manual(b); await tagHolds('Robot/State', 'Idle');
  // Stopped is not stale: past the five seconds after which old data is called that, the data is still live.
  const n = await call('sim.ticks'); await until('seven seconds of ticks', async () => await call('sim.ticks') >= n + 14);
  if (!(await L.state()).quality.ok) throw new Error('a line in Manual is reported as stale data');
  await press(p, 'Manual', SERVICE + 'R2/ToAuto'); await tagHolds('Line/Mode', 'Auto'); await tagIs('Line/Running', true);
});
test('jog: held it moves, let go it stops, both ways', async b => {
  const p = await manual(b);
  for (const [name, bit, sign] of [['JogDown', 'Robot/JogDown', -1], ['JogUp', 'Robot/JogUp', 1]]) {
    const from = await tag('Robot/Lift_mm');
    await comp(p, 'Manual', LIFT + 'Jogs/' + name).hover(); await p.mouse.down();
    await tagIs(bit, true);
    await until('the lift to move', async () => sign * (await tag('Robot/Lift_mm') - from) > 40);
    await textIs(p, 'Manual', LIFT + 'Vals/JogInd/V', sign > 0 ? 'JOGGING UP' : 'JOGGING DOWN');
    await p.mouse.up(); await tagIs(bit, false);
    const n = await call('sim.ticks'); await until('the lag to run out', async () => await call('sim.ticks') >= n + 4);
    await tagHolds('Robot/Lift_mm', await tag('Robot/Lift_mm'));
  }
  // Sliding off the button is letting go too.
  await comp(p, 'Manual', LIFT + 'Jogs/JogDown').hover(); await p.mouse.down(); await tagIs('Robot/JogDown', true);
  await p.mouse.move(5, 5); await tagIs('Robot/JogDown', false); await p.mouse.up();
});
test('jog: a press straight after a release does not start one', async b => {
  // The gateway may run the two scripts in either order, so a press this close to a release is not taken.
  const p = await manual(b), rest = ms => new Promise(r => setTimeout(r, ms));
  for (const [name, bit] of [['JogDown', 'Robot/JogDown'], ['JogUp', 'Robot/JogUp']]) {
    await comp(p, 'Manual', LIFT + 'Jogs/' + name).hover();
    for (let i = 0; i < 5; i++) {
      await rest(500); await p.mouse.down(); await tagIs(bit, true); await p.mouse.up();
      await rest(50); await p.mouse.down(); await rest(1000);
      const on = await tag(bit); await p.mouse.up(); if (on !== false) throw new Error(`${name}: a press 50 ms after the release started a jog`);
      await tagIs(bit, false);
    }
  }
});
test('jog: a press counts when the pointer comes straight from one button to the other, however slow the gateway', async b => {
  const p = await manual(b), cpus = n => execFileSync('docker', ['update', '--cpus', String(n), L.GATEWAY]), other = { JogUp: 'JogDown', JogDown: 'JogUp' }, at = {};
  for (const n of Object.keys(other)) { const q = await comp(p, 'Manual', LIFT + 'Jogs/' + n).boundingBox(); at[n] = [q.x + q.width / 2, q.y + q.height / 2]; }
  cpus(0.5);                     // the gateway runs the scripts of "left" and "pressed" side by side, and here often the second one first
  try {
    for (let i = 0; i < 16; i++) {
      const n = i % 2 ? 'JogUp' : 'JogDown'; await p.mouse.move(...at[other[n]]); await rest(700);
      await Promise.all([p.mouse.move(...at[n]), p.mouse.down()]); await rest(2000); const on = await L.tags(['Robot/JogUp', 'Robot/JogDown']);
      if (on[n === 'JogUp' ? 0 : 1] !== true || on.filter(Boolean).length !== 1) throw new Error(`press ${i + 1}, on ${n}: the bits are ${on}`);
      await p.mouse.up(); await tagIs('Robot/' + n, false);
    }
  } finally { cpus(require('os').cpus().length); await p.mouse.up(); }
});
test('jog: a gateway that is killed during one starts again with the lift still', async b => {
  for (const [name, bit] of [['JogDown', 'Robot/JogDown'], ['JogUp', 'Robot/JogUp']]) {
    await L.setTags({ 'Line/SimEnabled': true }); const p = await manual(b); await call('api.setSpeed', 5);
    await press(p, 'Manual', SERVICE + 'R1/Service'); await tagHolds('Robot/Lift_mm', 900); await call('api.setSpeed', 1);      // room both ways
    await comp(p, 'Manual', LIFT + 'Jogs/' + name).hover(); await p.mouse.down(); await tagIs(bit, true);
    const from = await tag('Robot/Lift_mm'); await until('the lift to move', async () => Math.abs(await tag('Robot/Lift_mm') - from) > 150);
    const at = await tag('Robot/Lift_mm'); await L.kill(p); await tagIs(bit, false, 4000);
    await until('the simulation running', async () => await call('sim.ticks') > 3); const now = await tag('Robot/Lift_mm');
    // 120 mm a second: what it still did before the kill, and no more.
    if (Math.abs(now - at) > 130) throw new Error(`the lift went on by itself from ${at} to ${now}`);
    await tagHolds('Robot/Lift_mm', now); await tagHolds(bit, false);
  }
});
test('MOVE TO SERVICE POS, MOVE TO HOME and STOP MOTION', async b => {
  await L.call('api.setSpeed', 5);
  const p = await manual(b);
  await press(p, 'Manual', SERVICE + 'R1/Service'); await textIs(p, 'Manual', LIFT + 'Vals/JogInd/V', 'MOVING'); await tagHolds('Robot/Lift_mm', 900);
  await tagIs('Operator/SeekLift', false);
  await L.call('api.setSpeed', 1);
  await press(p, 'Manual', SERVICE + 'R1/Home');
  await until('the lift on its way', async () => await tag('Robot/Lift_mm') < 860);
  await press(p, 'Manual', LIFT + 'Row3/StopMotion'); await tagIs('Operator/SeekLift', false);
  const n = await call('sim.ticks'); await until('the lag to run out', async () => await call('sim.ticks') >= n + 4);
  const held = await tag('Robot/Lift_mm'); if (!(held > 100)) throw new Error(`STOP MOTION left the lift at ${held}`);
  await tagHolds('Robot/Lift_mm', held);
  await L.call('api.setSpeed', 5);
  await press(p, 'Manual', SERVICE + 'R1/Home'); await tagHolds('Robot/Lift_mm', 0);
});
test('an open guard cancels a move, and closing it does not restart one', async b => {
  const p = await manual(b);
  await press(p, 'Manual', SERVICE + 'R1/Home'); await tagIs('Operator/SeekLift', true);
  await L.call('api.setGuards', false); await tagIs('Operator/SeekLift', false);
  await textIs(p, 'Manual', 'Footer/R', 'Guard circuit is open');
  await until('the jog button locked', () => comp(p, 'Manual', LIFT + 'Jogs/JogUp').isDisabled());
  await L.call('api.setGuards', true); await tagHolds('Operator/SeekLift', false);
  const n = await call('sim.ticks'); await until('the lag to run out', async () => await call('sim.ticks') >= n + 4);
  await tagHolds('Robot/Lift_mm', await tag('Robot/Lift_mm'));
});
test('gripper: cups and vacuum', async b => {
  const p = await manual(b);
  await press(p, 'Manual', GRIP + 'R1/CupsUp'); await tagHolds('Robot/GripperClosed', false);
  await press(p, 'Manual', GRIP + 'R1/CupsDn'); await tagHolds('Robot/GripperClosed', true);
  await press(p, 'Manual', GRIP + 'R2/VacOff'); await tagHolds('Robot/Vacuum_kPa', 0); await tagIs('Robot/GripperClosed', false);
  await press(p, 'Manual', GRIP + 'R2/VacOn'); await tagHolds('Robot/Vacuum_kPa', -62.4); await tagIs('Robot/GripperClosed', true);
});
test('MOTORS OFF inhibits motion, MOTORS ON gives it back', async b => {
  const p = await manual(b);
  await press(p, 'Manual', SERVICE + 'R2/MOff'); await tagHolds('Robot/MotorsOn', false);
  await textIs(p, 'Manual', 'Footer/R', 'motors are off');
  await press(p, 'Manual', SERVICE + 'R2/MOn'); await tagHolds('Robot/MotorsOn', true); await textIs(p, 'Manual', 'Footer/S', 'MOTION PERMITTED');
});
test('RESET AXIS clears an axis fault, and motion comes back in Manual', async b => {
  const p = await manual(b);
  await L.call('api.setFault', 'RobotAxisFault', true); await tagIs('Robot/Fault', true); await textIs(p, 'Manual', 'Footer/R', 'Robot fault');
  await press(p, 'Manual', LIFT + 'Row3/ResetAxis');
  await tagHolds('Faults/RobotAxisFault', false); await tagHolds('Robot/Fault', false); await textIs(p, 'Manual', 'Footer/S', 'MOTION PERMITTED');
});
test('EJECT PALLET 1 and 2, stopped and running', async b => {
  await L.call('api.setSpeed', 10);
  await until('cases on station 1 or 2', async () => await tag('Pallet/Station1/CasesPlaced') + await tag('Pallet/Station2/CasesPlaced') > 5, 60000);
  await L.call('api.setSpeed', 1);
  const p = await manual(b);
  for (const n of [1, 2]) {
    await press(p, 'Manual', `${ST}S${n}/E${n}`);
    await tagHolds(`Pallet/Station${n}/CasesPlaced`, 0); await tagIs(`Operator/Eject${n}`, false);
  }
  await press(p, 'Manual', SERVICE + 'R2/ToAuto'); await tagIs('Line/Running', true);
  await until('a first pick placed', async () => await tag('Pallet/Station1/CasesPlaced') + await tag('Pallet/Station2/CasesPlaced') >= 3, 40000);
  for (const n of [1, 2]) await press(p, 'Manual', `${ST}S${n}/E${n}`);
  await until('both emptied', async () => await tag('Pallet/Station1/CasesPlaced') + await tag('Pallet/Station2/CasesPlaced') === 0, 5000);
});
// Each fault, what it does to the cell, in every way the line can be stopped. Raised both
// before the line stops and after, and cleared while it is still stopped each time.
const EFFECT = {
  WrapperFilmFeed: { 'Safety/InterfacesOK': false, 'Zones/Z5/Fault': true, 'Zones/Z5/State': 'Fault' },
  ConveyorJam: { 'Zones/Z8/Fault': true, 'Zones/Z8/State': 'Fault', 'Conveyor/PE_Clear': false, 'Conveyor/PE_Length1': true },
  VacuumLow: { 'Zones/Z1/Fault': true, 'Robot/Fault': true, 'Robot/Healthy': false },
  RobotAxisFault: { 'Zones/Z1/Fault': true, 'Robot/Fault': true, 'Robot/Healthy': false },
  GuardOpen: { 'Safety/GuardsClosed': false, 'Robot/MotorsOn': false },
};
const HEALTHY = { 'Safety/InterfacesOK': true, 'Safety/GuardsClosed': true, 'Robot/Fault': false, 'Robot/FaultText': '', 'Robot/Healthy': true, 'Robot/Homed': true,
  'Zones/Z1/Fault': false, 'Zones/Z5/Fault': false, 'Zones/Z8/Fault': false, 'Zones/Z8/State': 'Idle' };
const all = (what, want) => until(what, async () => { const k = Object.keys(want), v = await L.tags(k), off = k.filter((t, i) => v[i] !== want[t]);
  if (off.length) throw new Error(off.map(t => `${t} is ${v[k.indexOf(t)]}`).join(', ')); return true; }, 8000);
for (const [how, on, motors] of [['the line stopped', { 'Operator/LineStopped': true }, true], ['the line in Manual', { 'Line/Mode': 'Manual' }, true],
  ['the motors off', { 'Operator/MotorsOff': true }, false]]) {
  test(`every fault shows and clears with ${how}`, async b => {
    for (const [f, effect] of Object.entries(EFFECT)) for (const first of [true, false]) {
      await fresh(); const when = `${f}, raised ${first ? 'before' : 'after'}`;
      if (first) { await L.setTags({ ['Faults/' + f]: true }); await all(when + ': in Auto', effect); }
      await L.setTags(on); await tagIs('Line/Running', false);
      if (!first) await L.setTags({ ['Faults/' + f]: true });
      await all(when + ': shown', effect);
      await L.setTags({ ['Faults/' + f]: false });
      await all(when + ': cleared', { ...HEALTHY, 'Robot/MotorsOn': motors });
      await until(when + ': its alarms gone', async () => !(await alarms()).some(a => a.active), 8000);
    }
  });
}
test('a wrapper fault cleared in Manual gives jog, HOME, SERVICE and gripper back', async b => {
  await L.setTags({ 'Faults/WrapperFilmFeed': true }); await tagIs('Safety/InterfacesOK', false);
  const p = await open(b, '/manual');
  await press(p, 'Manual', 'Banner/Sim/SimMt'); await enabled(p, 'Manual', SERVICE + 'R2/TakeManual'); await press(p, 'Manual', SERVICE + 'R2/TakeManual');
  await textIs(p, 'Manual', 'Footer/S', 'MOTION INHIBITED');
  await L.setTags({ 'Faults/WrapperFilmFeed': false });
  await textIs(p, 'Manual', 'Footer/S', 'MOTION PERMITTED');
  for (const c of [LIFT + 'Jogs/JogUp', LIFT + 'Jogs/JogDown', SERVICE + 'R1/Home', SERVICE + 'R1/Service', GRIP + 'R1/CupsDn', GRIP + 'R2/VacOn']) await enabled(p, 'Manual', c);
  const from = await tag('Robot/Lift_mm'); await press(p, 'Manual', SERVICE + 'R1/Home'); await until('the lift to move', async () => await tag('Robot/Lift_mm') < from - 40);
});
test('EJECT PALLET in the middle of a place: the cases go down to the empty pallet', async b => {
  // Three layers up, on the way down with a set of cases.
  const info = async () => (await L.json('admin?cmd=status')).status.sim;
  await L.call('api.setSpeed', 10);
  const up = await until('a set on its way to layer 3', async () => { const i = await info(); return i.layer >= 2 && i.phase === 'Lift' && i; }, 90000, 50);
  await L.call('api.setSpeed', 1);
  await until('Lower', async () => (await info()).phase === 'Lower', 30000, 50);
  const n = (await info()).activeStation, p = await open(b, '/manual');
  await press(p, 'Manual', 'Banner/Sim/SimMt'); await enabled(p, 'Manual', `${ST}S${n}/E${n}`); 
  await until('Lower, next time round if this one is past', async () => (await info()).phase === 'Lower' && (await info()).layer >= 2, 40000, 50);
  await press(p, 'Manual', `${ST}S${n}/E${n}`); await tagIs(`Pallet/Station${n}/CasesPlaced`, 0);
  if ((await info()).layer !== 0) throw new Error(`the arm is still aiming at layer ${(await info()).layer + 1}`);
  let low = 9; await until('the cases down', async () => { const i = await info(); if (['Lower', 'Release'].includes(i.phase)) low = Math.min(low, i.wristY_m); return await tag(`Pallet/Station${n}/CasesPlaced`) === 3; }, 30000, 50);
  // Deck, one case and the gripper: 0.14 + 0.02 + 0.22 + 0.23 m.
  if (Math.abs(low - 0.61) > 0.03) throw new Error(`the wrist only came down to ${low} m; the first layer is placed at 0.61`);
  if (!up) throw new Error('no cycle seen');
});

// ---- Alarms ----------------------------------------------------------------
const alarms = () => L.json('admin?cmd=alarms').then(j => j.alarms);
const jam = a => a.find(x => /Carton Jam/.test(x.name));
test('acknowledge and shelve on the status table, history in the journal', async b => {
  await L.call('api.setFault', 'ConveyorJam', true);
  await until('the jam alarm', async () => jam(await alarms()));
  const p = await open(b, '/alarms');
  const table = comp(p, 'Alarms', 'Body/Live/Body/Status');
  const row = name => table.locator('[role="row"], .tr, .ia_table__body__rowGroup').filter({ hasText: name }).first();
  // Tick a row and press a toolbar button. The stock table clears its ticks whenever rows
  // arrive, its own first load included, and the toolbar goes with them; so the row is ticked
  // when it is not ticked, as a person would, until the button takes the press.
  const tickAndPress = async (name, button) => {
    await row(name).waitFor({ timeout: 20000 });
    const b = p.getByRole('button', { name: button, exact: true });
    await until(`${name} ticked and ${button} pressed`, async () => {
      if (!await row(name).locator('[data-state="checked"]').count()) await row(name).locator('label').first().click({ timeout: 2000 });
      await b.click({ timeout: 1500 }); return true; }, 30000);
  };
  await tickAndPress('Carton Jam', 'Acknowledge');
  await until('the jam acknowledged', async () => jam(await alarms()).acked);
  const tabs = p.getByText('HISTORICAL', { exact: true }); await tabs.click();
  await until('the event in the journal', async () => /Carton Jam/.test(await comp(p, 'Alarms', 'Body/Hist/Body/Journal').innerText()), 40000, 500);
  await p.getByText('ACTIVE', { exact: true }).first().click(); await table.waitFor();
  await L.call('api.setFault', 'GuardOpen', true);
  await row('Guard Circuit Open').waitFor({ timeout: 20000 });       // an open guard raises two, a tick apart
  await tickAndPress('Guard Door Open', 'Shelve');
  await p.getByText(/^(5|15|30) min/i).first().click();
  await until('the guard alarm shelved', async () => (await L.rig({ shelved: true })).result.some(a => a.includes('GuardsClosed') || a.includes('GuardOpen')));
});

test('acknowledge all, when the rows that are ticked have been acknowledged already', async b => {
  await L.call('api.setFault', 'ConveyorJam', true); await until('the jam alarm', async () => jam(await alarms()));
  const p = await open(b, '/alarms'), boxes = p.locator('.alarmStatusTable [data-column-id="select"] label'), ack = p.getByRole('button', { name: 'Acknowledge', exact: true });
  if (!await acknowledgeAll(p)) throw new Error('the jam was not acknowledged');
  // Ticked, acknowledged, still standing: the button is there and greyed out.
  await until('the button greyed out', async () => { if (!await ack.isVisible()) await boxes.last().click({ timeout: 2000 }); return await ack.isVisible() && !await ack.isEnabled(); });
  await L.call('api.setFault', 'GuardOpen', true); await until('the guard alarms', async () => (await alarms()).filter(a => !a.acked).length >= 2); await p.getByText(/^UNACKED [1-9]/).waitFor();
  if (!await acknowledgeAll(p)) throw new Error('the page still counts unacknowledged alarms'); await until('all acknowledged', async () => (await alarms()).every(a => a.acked));
});

// ---- Setup -----------------------------------------------------------------
// The journal's name is put back whatever the test finds, so that the next one starts from a sound gateway.
const journalNamed = fn => async b => { const name = await tag('Line/JournalName'); try { await fn(b); } finally { await L.setTags({ 'Line/JournalName': name }); } };
const INSTALL = 'Body/Left/Install/Body/R/';
test('CHECK, STATUS and RUN SETUP reply on the page', async b => {
  const p = await open(b, '/setup');
  for (const [btn, says] of [['Status', /^status -> OK/], ['Check', /^check -> OK/], ['Setup', /^setup -> OK/]]) { await press(p, 'Setup', INSTALL + btn); await panel.answer(p, says); }
});
// The panel still shows this answer, and the whole of it.
const stays = async (p, re, or) => { const a = await panel.settled(p); if (!re.test(a.msg)) throw new Error(or); };
const rest = ms => new Promise(r => setTimeout(r, ms));
// The gateway timer that runs the simulation, really stopped or started.
async function simTimer(on) {
  execFileSync('docker', ['exec', L.GATEWAY, 'sed', '-i', `s/"enabled": ${!on}/"enabled": ${on}/`, `/usr/local/bin/ignition/data/projects/${L.PROJECT}/ignition/timer/CellSim/resource.json`]); await L.rig({ scan: true });
  await until(`the timer ${on ? 'running' : 'stopped'}`, async () => { const n = await call('sim.ticks'); await rest(1600); return (await call('sim.ticks') !== n) === on; }, 60000);
}
test('Setup shows the answer to a press, not that of the check the page runs when it opens', async b => {
  const p = await open(b, '/setup');
  // Another tab of the same session, which Edge allows. A tab that is loaded again would get its old view back, which checks nothing.
  const tab = async () => { const [t] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(u => { window.open(u, '_blank', 'noopener'); }, L.url('/setup'))]); await comp(t, 'Setup', INSTALL + 'Status').waitFor(); return t; };
  try {
    // With the timer stopped the check looks for a tick for five seconds, so the press is always in the middle of it.
    await simTimer(false);
    for (let i = 1; i <= 3; i++) {
      const t = await tab(); if ((await panel.look(t)).msg) throw new Error('the page had checked already: nothing is proved');
      await press(t, 'Setup', INSTALL + 'Status'); await panel.answer(t, /^status -> OK/);
      await rest(8000); await stays(t, /^status -> OK/, 'the page\'s own check replaced the answer to STATUS'); await t.close();
    }
    // And with nothing pressed its own answer is shown.
    const t = await tab(); await panel.answer(t, /^check -> FAILED: Cell simulation$/); await t.close();
  } finally { await simTimer(true); }
});
test('Setup shows the answer to what was asked last, whatever ends last', async b => {
  const p = await open(b, '/setup');
  for (let i = 1; i <= 5; i++) {
    // RUN SETUP takes longer than STATUS, which is asked after it.
    await press(p, 'Setup', INSTALL + 'Setup'); await press(p, 'Setup', INSTALL + 'Status'); await rest(4000);
    await stays(p, /^status -> OK/, 'the answer to RUN SETUP replaced the answer to STATUS, asked after it');
  }
  await press(p, 'Setup', INSTALL + 'Setup'); await panel.answer(p, /^setup -> OK/);
});
test('Setup never draws parts of two answers, however slow the gateway', async b => {
  const p = await open(b, '/setup'), names = ['Msg', 'RawBox/Raw']; for (let i = 0; i < 8; i++) for (const k of 'LNS') names.push(`R${i}/${k}`);
  await press(p, 'Setup', INSTALL + 'Check'); await panel.answer(p, /^check -> /);      // pressed: on Edge the page still has an older answer
  // Every frame the browser paints is looked at, and each new look of the panel kept.
  await p.evaluate(ids => { let last = ''; window.__drawn = []; const look = () => {
    const e = ids.map(i => document.querySelector(`[data-component-path="${i}"]`)), c = getComputedStyle(e[0]);
    const now = c.visibility === 'hidden' ? '' : JSON.stringify(e.map(x => [x.textContent, getComputedStyle(x).opacity, getComputedStyle(x).backgroundColor]));
    if (now && now !== last) { last = now; window.__drawn.push(now); } requestAnimationFrame(look); }; look(); }, names.map(panel.id));
  const cpus = n => execFileSync('docker', ['update', '--cpus', String(n), L.GATEWAY]);
  cpus(0.25);                    // the changes of one answer reach the browser a tenth of a second apart at most, and here that happens
  try {
    for (let i = 0; i < 24; i++) {
      await p.evaluate(() => { window.__drawn = []; });
      await press(p, 'Setup', INSTALL + (i % 2 ? 'Check' : 'Status')); await panel.answer(p, i % 2 ? /^check -> / : /^status -> /, 30000); await rest(150);
      const drawn = await p.evaluate(() => window.__drawn);
      if (drawn.length !== 1) throw new Error(`answer ${i + 1} was drawn in ${drawn.length} steps: ${drawn.map(d => d.slice(0, 60)).join(' then ')}`);
    }
  } finally { cpus(require('os').cpus().length); }
});
test('RUN SETUP puts back what is missing', journalNamed(async b => {
  const p = await open(b, '/setup');
  await L.call('api.setMode', 'Auto'); await L.setTags({ 'Line/JournalName': 'nothing' });
  if ((await L.json('admin?cmd=check')).check.ok) throw new Error('the check passed with a wrong journal name');
  await press(p, 'Setup', INSTALL + 'Setup');
  await until('every row green', async () => (await L.json('admin?cmd=check')).check.ok, 40000, 1000);
}));
// What an operator has set, by itself: the tags as they are set, and what the simulator makes of them.
const HELD = {
  'the line stopped': { 'Operator/LineStopped': true },
  'a zone stopped': { 'Operator/Z6Stopped': true, 'Operator/Z1Stopped': true },
  'a fault standing': { 'Faults/GuardOpen': true, 'Faults/WrapperFilmFeed': true },
  'the line in Manual': { 'Line/Mode': 'Manual', 'Robot/JogUp': true, 'Robot/JogDown': true },
};
const KEPT = ['Line/Mode', 'Line/SimEnabled', 'Safety/GuardsClosed', 'Robot/JogUp', 'Robot/JogDown', 'Operator/LineStopped', 'Operator/MotorsOff', 'Operator/SeekLift',
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(z => `Operator/Z${z}Stopped`), ...['GuardOpen', 'RobotAxisFault', 'VacuumLow', 'ConveyorJam', 'WrapperFilmFeed'].map(f => 'Faults/' + f)];
// STATUS first, so that the answer to RUN SETUP is a new one.
const setupSays = async (p, re) => { await press(p, 'Setup', INSTALL + 'Status'); await panel.answer(p, /^status -> OK/);
  await press(p, 'Setup', INSTALL + 'Setup'); const a = await panel.answer(p, /^setup -> /, 60000); if (!re.test(a.msg)) throw new Error('it said: ' + a.msg); return a; };
const same = async (before, when) => { const now = await L.tags(KEPT), moved = KEPT.filter((t, i) => now[i] !== before[i]);
  if (moved.length) throw new Error(`${when}: ${moved.map(t => `${t} was ${before[KEPT.indexOf(t)]}, now ${now[KEPT.indexOf(t)]}`).join('; ')}`); };
for (const [what, held] of Object.entries(HELD)) test(`RUN SETUP twenty times with ${what} changes nothing the operator set`, async b => {
  const p = await open(b, '/setup'), jog = held['Robot/JogUp'];
  await L.setTags(held); for (const [t, v] of Object.entries(held)) await tagHolds(t, v);
  const before = await L.tags(KEPT);
  for (let i = 1; i <= 20; i++) {
    // Both bits at once move nothing. The simulator takes down a bit that stood for 30 s, so they are set anew.
    if (jog && i % 5 === 0) { await L.setTags({ 'Robot/JogUp': false, 'Robot/JogDown': false }); await tagHolds('Robot/JogUp', false); await L.setTags(held); }
    const a = await setupSays(p, /^setup -> OK/); await same(before, `after press ${i}`);
    if (a.rows[7].led !== 'ok') throw new Error(`after press ${i} the simulation's lamp is not green`);
  }
});
test('a simulation whose timer is stopped is reported by RUN SETUP and CHECK, and nothing is changed', async b => {
  const p = await open(b, '/setup');
  await L.setTags({ 'Operator/LineStopped': true, 'Operator/Z6Stopped': true, 'Faults/ConveyorJam': true, 'Line/Mode': 'Manual' }); await tagHolds('Line/Running', false);
  const before = await L.tags(KEPT);
  try {
    await simTimer(false);
    const a = await setupSays(p, /^setup -> FAILED: Cell simulation$/); await same(before, 'with the timer stopped');
    if (a.rows[7].led !== 'bad') throw new Error('the simulation\'s lamp is ' + a.rows[7].led);
    if (!/is on but does not run/.test(a.rows[7].state) || !/^Cell simulation: .*is on but does not run/.test(a.raw)) throw new Error('the reason is not on the page');
    await press(p, 'Setup', INSTALL + 'Check'); await panel.answer(p, /^check -> FAILED: Cell simulation$/);
  } finally { await simTimer(true); }
  await setupSays(p, /^setup -> OK/); await same(before, 'with the timer back');
});
test('RESET DEMO clears faults, stops and simulated alarms', async b => {
  const p = await open(b, '/setup');
  await L.setTags({ 'Faults/ConveyorJam': true, 'Operator/LineStopped': true, 'Operator/Z6Stopped': true, 'Line/Mode': 'Manual', 'CadSim/Sim1/Active': true });
  await press(p, 'Setup', INSTALL + 'Reset');
  for (const [t, v] of [['Faults/ConveyorJam', false], ['Operator/LineStopped', false], ['Operator/Z6Stopped', false], ['Line/Mode', 'Auto'], ['CadSim/Sim1/Active', false]]) await tagHolds(t, v);
  await tagIs('Line/Running', true);
});
test('simulation speed, on and off', async b => {
  const p = await open(b, '/setup');
  for (const [s, v] of [['S5', 5], ['S20', 20], ['S60', 60], ['S1', 1]]) { await press(p, 'Setup', 'Body/Side/Speed/Body/Speeds/' + s); await tagHolds('Line/SimSpeed', v); }
  await press(p, 'Setup', 'Body/Side/Speed/Body/Sim/SimOff'); await tagHolds('Line/SimEnabled', false); await tagIs('Line/Running', false);
  await until('the stopped simulation reported as stale data', async () => (await L.state()).quality.stale);
  await press(p, 'Setup', 'Body/Side/Speed/Body/Sim/SimOn'); await tagHolds('Line/SimEnabled', true); await tagIs('Line/Running', true);
});
const FAULTS = { WrapperFilmFeed: 'Film Feed', ConveyorJam: 'Carton Jam', VacuumLow: 'Vacuum Low', GuardOpen: 'Guard', RobotAxisFault: 'Axis' };
test('each fault: INJECT raises its alarm, CLEAR clears it', async b => {
  const p = await open(b, '/setup');
  for (const [f, alarm] of Object.entries(FAULTS)) {
    await press(p, 'Setup', `Body/Right/Faults/Body/Fault${f}/B/Inj`); await tagHolds('Faults/' + f, true);
    await until(`the ${alarm} alarm`, async () => (await alarms()).some(a => a.name.includes(alarm) && a.active));
    await press(p, 'Setup', `Body/Right/Faults/Body/Fault${f}/B/Clr`); await tagHolds('Faults/' + f, false);
    await until(`the ${alarm} alarm gone`, async () => !(await alarms()).some(a => a.name.includes(alarm) && a.active));
  }
});
test('with the simulation off, the simulator writes nothing at all', async b => {
  // Everything but the three alarm summaries, which the screens need whoever drives the tags.
  const names = (await L.call('tagdata.paths')).filter(t => !/^Line\/Alarm/.test(t)), stamps = async () => (await L.rig({ stamps: names })).result;
  await L.call('sim.switchOff'); await tagIs('Line/Running', false);
  // Work left lying about for it: a fault, a jog bit, a pallet to eject, a move of the lift.
  await L.setTags({ 'Faults/WrapperFilmFeed': true, 'Robot/JogUp': true, 'Operator/Eject1': true, 'Operator/SeekLift': true, 'Line/Mode': 'Manual' });
  const before = await stamps(); const n = await L.call('sim.ticks');
  await until('twenty ticks', async () => await L.call('sim.ticks') >= n + 20, 30000);
  const after = await stamps(), moved = names.filter((t, i) => after[i] !== before[i]);
  if (moved.length) throw new Error('written: ' + moved.join(', '));
  await L.setTags({ 'Robot/JogUp': false, 'Operator/Eject1': false });
});
test('with the simulation off, START LINE and Setup say so, and so does every press that needs it', async b => {
  // STATUS first: the check the page runs when it opens may still be looking at a simulation that is on.
  const p = await open(b, '/setup'); await press(p, 'Setup', INSTALL + 'Status'); await panel.answer(p, /^status -> OK/);
  await press(p, 'Setup', 'Body/Side/Speed/Body/Sim/SimOff'); await tagIs('Line/SimEnabled', false);
  const off = async (view, name) => { await press(p, view, name); const pop = p.locator('#popup-notDone'); await pop.getByText('The simulation is off').waitFor();
    await comp(p, 'NotDone', 'Buttons/Close', 'notDone').click(); await pop.waitFor({ state: 'detached' }); };
  await press(p, 'Setup', INSTALL + 'Check'); const off1 = await panel.answer(p, /^check -> OK; the simulation is OFF/);
  if (!/^OFF, and left off/.test(off1.rows[7].state)) throw new Error('its row says: ' + off1.rows[7].state);
  await press(p, 'Setup', INSTALL + 'Reset'); await panel.answer(p, /^reset -> FAILED/);
  await off('Setup', 'Body/Right/Faults/Body/FaultConveyorJam/B/Inj'); await off('Setup', 'Body/Right/Faults/Body/ClearAll'); await tagHolds('Faults/ConveyorJam', false);
  await p.goto(L.url('/overview')); await L.settled(p);
  await textIs(p, 'Overview', 'Body/Rail/LineBtns/StartLine', 'simulation is off'); await off('Overview', 'Body/Rail/LineBtns/StartLine'); await off('Overview', 'Body/Rail/Zones/CardZ2/Btns/Stop');
  await p.goto(L.url('/manual')); await L.settled(p); await press(p, 'Manual', 'Banner/Sim/SimMt'); await off('Manual', SERVICE + 'R2/TakeManual');
  await p.goto(L.url('/setup')); await L.settled(p); await press(p, 'Setup', 'Body/Side/Speed/Body/Sim/SimOn'); await tagIs('Line/Running', true);
  await p.goto(L.url('/overview')); await L.settled(p); await until('START LINE as usual', async () => (await text(p, 'Overview', 'Body/Rail/LineBtns/StartLine')).trim() === 'START LINE');
});
// Every other button that writes, with the tag it writes refusing it.
const REFUSED = [['/manual', 'Manual', SERVICE + 'R2/ToAuto', 'Line/Mode'], ['/manual', 'Manual', GRIP + 'R1/CupsDn', 'Robot/GripperClosed'], ['/manual', 'Manual', GRIP + 'R1/CupsUp', 'Robot/GripperClosed'],
  ['/manual', 'Manual', GRIP + 'R2/VacOn', 'Robot/Vacuum_kPa'], ['/manual', 'Manual', GRIP + 'R2/VacOff', 'Robot/Vacuum_kPa'], ['/manual', 'Manual', LIFT + 'Row3/ResetAxis', 'Robot/FaultText'],
  ['/manual', 'Manual', SERVICE + 'R2/MOff', 'Operator/MotorsOff'], ['/manual', 'Manual', ST + 'S1/E1', 'Operator/Eject1'], ['/manual', 'Manual', SERVICE + 'R1/Home', 'Operator/SeekLift'], ['/manual', 'Manual', LIFT + 'Jogs/JogUp', 'Robot/JogUp'],
  ['/setup', 'Setup', 'Body/Right/Faults/Body/FaultConveyorJam/B/Inj', 'Faults/ConveyorJam'], ['/setup', 'Setup', 'Body/Right/Faults/Body/FaultConveyorJam/B/Clr', 'Faults/ConveyorJam'], ['/setup', 'Setup', 'Body/Right/Faults/Body/ClearAll', 'Faults/ConveyorJam'],
  ['/setup', 'Setup', 'Body/Side/Speed/Body/Sim/SimOff', 'Line/SimEnabled'], ['/setup', 'Setup', 'Body/Side/Speed/Body/Sim/SimOn', 'Line/SimEnabled']];
test('every button whose tag refuses says so', async b => {
  const p = await open(b, '/manual'), pop = p.locator('#popup-notDone'); let at = '';
  for (const [route, view, name, t] of REFUSED) {
    if (route !== at) { await p.goto(L.url(at = route)); await L.settled(p);
      if (route === '/manual') { await press(p, 'Manual', 'Banner/Sim/SimMt'); await enabled(p, 'Manual', SERVICE + 'R2/TakeManual'); await press(p, 'Manual', SERVICE + 'R2/TakeManual'); await tagIs('Line/Mode', 'Manual'); } }
    const i = t.lastIndexOf('/'), lock = on => L.rig({ configure: { parent: t.slice(0, i), tags: [{ name: t.slice(i + 1), readOnly: on }] } });
    await lock(true);
    // JOG is held: a press and its release at once may start nothing, and then there is nothing to say.
    const jog = /Jogs/.test(name);
    try { if (jog) { await enabled(p, view, name); await comp(p, view, name).hover(); await p.mouse.down(); } else await press(p, view, name); await pop.getByText('did not accept it').waitFor().catch(e => { throw new Error(`${name} said nothing`); }); }
    finally { await lock(false); if (jog) await p.mouse.up(); }
    await comp(p, 'NotDone', 'Buttons/Close', 'notDone').click(); await pop.waitFor({ state: 'detached' });
  }
  if (await tag('Line/Mode') !== 'Manual' && at === '/manual') throw new Error('the mode moved');
});
test('RUN SETUP with a step that fails: the page says FAILED and which, over all eight rows', journalNamed(async b => {
  const lock = on => L.rig({ configure: { parent: 'Line', tags: [{ name: 'JournalName', readOnly: on }] } });
  await L.setTags({ 'Line/JournalName': '' }); await lock(true);
  const p = await open(b, '/setup');
  try {
    await press(p, 'Setup', INSTALL + 'Setup'); const a = await panel.answer(p, /^setup -> FAILED: Alarm journal$/, 60000);
    if (a.rows.map(r => r.name).join() !== panel.TITLES.join()) throw new Error('the rows are ' + a.rows.map(r => r.name).join());
    if (a.rows[6].led !== 'bad' || a.rows.filter(r => r.led === 'ok').length !== 7) throw new Error('the lamps are ' + a.rows.map(r => r.led).join());
    if (!/^Alarm journal: .*JournalName was not written/.test(a.raw)) throw new Error('the reason is not on the page');
  } finally { await lock(false); }
  await press(p, 'Setup', INSTALL + 'Setup'); const b2 = await panel.answer(p, /^setup -> OK/, 60000); if (b2.rows[6].led !== 'ok') throw new Error('the journal\'s lamp is still not green');
}));
test('REBUILD TAGS warns first, then puts every tag back to the default', async b => {
  await L.rig({ configure: { parent: 'Config', tags: [{ name: 'Layers', value: 4 }] } }); await tagIs('Config/Layers', 4);
  const p = await open(b, '/setup');
  await press(p, 'Setup', INSTALL + 'Rebuild'); await p.locator('#popup-rebuildTags').waitFor();
  if (!/no undo/.test(await text(p, 'RebuildTags', 'Lost', 'rebuildTags'))) throw new Error('the popup does not say what is lost');
  await press(p, 'RebuildTags', 'Buttons/Close', 'rebuildTags'); await p.locator('#popup-rebuildTags').waitFor({ state: 'detached' });
  await tagHolds('Config/Layers', 4);
  await press(p, 'Setup', INSTALL + 'Rebuild'); await press(p, 'RebuildTags', 'Buttons/Rebuild', 'rebuildTags');
  await textIs(p, 'RebuildTags', 'Reply', 'every value is back to its default', 'rebuildTags'); await tagHolds('Config/Layers', 5);
  await until('every row green', async () => (await L.json('admin?cmd=check')).check.ok, 40000, 1000);
});
test('a press that cannot be carried out says so, and why', async b => {
  const p = await open(b, '/overview'), pop = p.locator('#popup-notDone');
  await L.rig({ configure: { parent: 'Operator', tags: [{ name: 'LineStopped', readOnly: true }] } });
  try {
    await press(p, 'Overview', 'Body/Rail/LineBtns/StopLine'); await pop.waitFor();
    await until('the reason', async () => /did not accept it.*LineStopped/s.test(await pop.innerText()));
    await L.settled(p); await L.fits(pop); await comp(p, 'NotDone', 'Buttons/Close', 'notDone').click(); await pop.waitFor({ state: 'detached' });
  } finally { await L.rig({ configure: { parent: 'Operator', tags: [{ name: 'LineStopped', readOnly: false }] } }); }
  await L.rig({ deleteTags: ['Operator/LineStopped'] });
  await press(p, 'Overview', 'Body/Rail/LineBtns/StopLine'); await pop.getByText('press RUN SETUP once').waitFor(); await L.settled(p); await L.fits(pop);
  await comp(p, 'NotDone', 'Buttons/Setup', 'notDone').click(); await comp(p, 'Setup', INSTALL + 'Setup').waitFor();
  await L.call('setup.fix', 'tags'); await tagIs('Operator/LineStopped', false);
});
test('CLEAR ALL FAULTS', async b => {
  const p = await open(b, '/setup');
  for (const f of Object.keys(FAULTS)) await L.setTags({ ['Faults/' + f]: true });
  await tagIs('Robot/Fault', true);
  await press(p, 'Setup', 'Body/Right/Faults/Body/ClearAll');
  for (const f of Object.keys(FAULTS)) await tagHolds('Faults/' + f, false);
  await tagIs('Robot/Fault', false);
});

L.run('operator', tests);
