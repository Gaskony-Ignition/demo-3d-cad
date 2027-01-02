// An upgrade as a person does it: a gateway running a published version, 1.19.3 or $FROM, set up and then
// made its own (other dimensions, tags pointed elsewhere, an alarm retuned, a tag added),
// gets the new version put over it. Before RUN SETUP every operator button works or says
// what to do; after it everything works and nothing the user changed has moved.
//
//   tools/test/run.sh upgrade [<new zip>]        a standard gateway, through its own Import Project page
//   tools/test/run.sh upgrade-edge [<new zip>]   Edge, by replacing the project folder (docs/EDGE.md)
const { execFileSync } = require('child_process');
const L = require('./lib.js');
const over = require('./over.js');
const { until, comp, open, tag, tagIs, tagHolds, rig, json } = L;

const FROM = process.env.FROM || '1.19.3', OLD = FROM === '1.19.3';      // OLD: it lacks tags that the buttons of today write
const EDGE = process.env.EDITION === 'edge';
const version = async () => (await json('admin?cmd=version')).version;
const press = async (p, view, name) => { const c = comp(p, view, name); await until(`${name} to be enabled`, () => c.isEnabled()); await c.click(); };

// What this user changed. Values first, then where two tags read from.
const VALUES = { 'Line/SimEnabled': false, 'Config/Layers': 4, 'Config/CaseH_mm': 260, 'Line/SimSpeed': 2 };
const POINTED = {
  'Config/PalletW_mm': { tagType: 'AtomicTag', valueSource: 'reference', dataType: 'Int4', sourceTagPath: '[~]MyPlc/PalletWidth' },
  'Pallet/Station1/PatternName': { tagType: 'AtomicTag', valueSource: 'expr', dataType: 'String', expression: '"Olives " + "2.5 kg"' },
};
const RETUNED = 'Safety/AirPressure_kPa', LIMIT = 480;  // an alarm's setpoint, 550 as published
const config = async t => (await rig({ configured: t })).result;
const sources = async () => { const out = {}; for (const t of Object.keys(POINTED)) { const c = await config(t); out[t] = [c.valueSource, c.sourceTagPath, c.expression].join(' '); } return out; };
const kept = async () => {
  for (const [t, v] of Object.entries(VALUES)) if (await tag(t) !== v) throw new Error(`${t} was ${v}, now ${await tag(t)}`);
  const now = JSON.stringify(await sources()); if (now !== mine.sources) throw new Error(`the sources were ${mine.sources}, now ${now}`);
  if (await tag('Config/PalletW_mm') !== 1165) throw new Error('the pallet width does not follow the PLC tag');
  if (await tag('Pallet/Station1/PatternName') !== 'Olives 2.5 kg') throw new Error('the pattern name is not the user\'s');
  const a = (await config(RETUNED)).alarms[0]; if (+a.setpointA !== LIMIT) throw new Error(`the setpoint of ${a.name} was ${LIMIT}, now ${a.setpointA}`);
  if (await tag('Line/MyOwnNote') !== 'keep me') throw new Error('the user\'s own tag is gone');
};
const mine = {};
// The 3D cell's parts list, edited as a Designer save leaves it: one more part than shipped.
const VIEW = `/usr/local/bin/ignition/data/projects/${L.PROJECT}/com.inductiveautomation.perspective/views/Machine/Scene`, ASIDE = '/usr/local/bin/ignition/data/my-parts-list';
const docker = (...a) => execFileSync('docker', ['exec', '-u', 'ignition', L.GATEWAY, ...a], { encoding: 'utf8', maxBuffer: 1e7 });
// As the 3D page reads it from the folder, and as the gateway itself holds it: they differ until the gateway has looked.
const parts = async () => [(await json('admin?cmd=scene')).scene.parts, JSON.parse((await rig({ exported: 'com.inductiveautomation.perspective/views/Machine/Scene/view.json' })).result).custom.parts].map(l => l.map(p => p.name));
const partsAre = (n, own) => until(`${n} parts${own ? ', mine among them' : ''}`, async () => { const both = await parts(); if (both.some(p => p.length !== n || p.includes('myPost') !== own)) throw new Error(`the folder and the gateway have ${both.map(p => p.length + ' parts, myPost ' + p.includes('myPost')).join(' and ')}`); return true; });
// This user had the simulation switched off; it has to stay so but for the tests that need it.
const on = async v => { await L.setTags({ 'Line/SimEnabled': v }); };

// Buttons that write a tag 1.19.3 did not have, and what each should leave behind.
const BUTTONS = [['/overview', 'Overview', 'Body/Rail/LineBtns/StopLine', { 'Operator/LineStopped': true, 'Line/Running': false }],
  ['/overview', 'Overview', 'Body/Rail/LineBtns/StartLine', { 'Operator/LineStopped': false, 'Line/Running': true }],
  ['/overview', 'Overview', 'Body/Rail/Zones/CardZ3/Btns/Stop', { 'Operator/Z3Stopped': true }],
  ['/overview', 'Overview', 'Body/Rail/Zones/CardZ3/Btns/Start', { 'Operator/Z3Stopped': false }],
  ['/manual', 'Manual', 'Body/Mid/Service/Body/R2/MOff', { 'Operator/MotorsOff': true, 'Robot/MotorsOn': false }],
  ['/manual', 'Manual', 'Body/Mid/Service/Body/R2/MOn', { 'Operator/MotorsOff': false, 'Robot/MotorsOn': true }]];
async function manual(p) {
  await press(p, 'Manual', 'Banner/Sim/SimMt'); await press(p, 'Manual', 'Body/Mid/Service/Body/R2/TakeManual'); await tagIs('Line/Mode', 'Manual');
}
async function buttons(p, check) {
  let at = '';
  for (const [route, view, name, want] of BUTTONS) {
    if (route !== at) { await p.goto(L.url(at = route)); await L.settled(p); if (route === '/manual') await manual(p); }
    await check(p, view, name, want);
  }
  await L.setTags({ 'Line/Mode': 'Auto' });
}

const said = p => p.locator('#popup-notDone');

L.run('upgrade', [
  [`${FROM} is set up, and the user makes it their own`, async b => {
    if (await version() !== FROM) throw new Error(`the gateway runs ${await version()}, not the published ${FROM}`);
    await L.call('setup.run');
    // 1.19.3 leaves the journal's name empty on about one new gateway in twenty (gate/flakes.md). That gateway
    // is upgraded too, so the name is emptied here every time and RUN SETUP of the new version has to mend it.
    await until(FROM + ' set up', async () => { const red = (await json('admin?cmd=check')).check.items.filter(i => !i.ok && !/JournalName reads ''/.test(i.detail));
      if (red.length) throw new Error(red.map(i => i.key + ': ' + i.detail).join('; ')); return true; }, 60000, 1000);
    await rig({ configure: { tags: [{ name: 'MyPlc', tagType: 'Folder', tags: [{ name: 'PalletWidth', tagType: 'AtomicTag', valueSource: 'memory', dataType: 'Int4', value: 1165 }] }], policy: 'o' } });
    await rig({ configure: { parent: 'Line', tags: [{ name: 'MyOwnNote', tagType: 'AtomicTag', valueSource: 'memory', dataType: 'String', value: 'keep me' }], policy: 'o' } });
    for (const [t, c] of Object.entries(POINTED)) { const i = t.lastIndexOf('/'); await rig({ configure: { parent: t.slice(0, i), tags: [{ name: t.slice(i + 1), ...c }], policy: 'm' } }); }
    const alarms = (await config(RETUNED)).alarms; alarms[0].setpointA = LIMIT;
    await rig({ configure: { parent: 'Safety', tags: [{ name: RETUNED.split('/')[1], alarms }], policy: 'm' } });
    const view = JSON.parse(docker('cat', VIEW + '/view.json')), column = view.custom.parts.find(p => p.name === 'column'); mine.parts = view.custom.parts.length + 1;
    view.custom.parts.push({ name: 'myPost', type: 'box', size: [0.2, 1, 0.2], at: [2, 0.5, 2], material: column.material });
    // A save also writes down who changed the view and when, and the gateway goes by that.
    const resource = JSON.parse(docker('cat', VIEW + '/resource.json')); resource.attributes = { lastModification: { actor: 'admin', timestamp: new Date().toISOString().replace(/\.\d+/, '') } };
    for (const [file, text] of [['view.json', view], ['resource.json', resource]]) execFileSync('docker', ['exec', '-i', '-u', 'ignition', L.GATEWAY, 'sh', '-c', `cat > '${VIEW}/${file}'`], { input: JSON.stringify(text, null, 2) });
    await over.scan(b); await partsAre(mine.parts, true);
    docker('cp', '-r', VIEW, ASIDE);            // docs/CHANGING-THE-3D-CELL.md, step 1
    await L.setTags({ ...VALUES, 'Line/JournalName': '' });
    mine.sources = JSON.stringify(await sources());
    if (!/reference/.test(mine.sources) || !/expr/.test(mine.sources)) throw new Error('the tags were not pointed elsewhere: ' + mine.sources);
    await until('the user\'s gateway', async () => { await kept(); return true; });
  }],
  ['the new version goes over it', async b => {
    await over(b);
    await until('its tags back', async () => { await kept(); return true; }, 60000, 500);
    // And they stay so once the new version's own timer has run.
    const n = await L.call('sim.ticks'); await until('four ticks of the new version', async () => await L.call('sim.ticks') >= n + 4); await kept();
  }],
  ...!OLD ? [] : [['before RUN SETUP every button that needs a new tag says that Setup must be run', async b => {
    if ((await json('admin?cmd=check')).check.ok) throw new Error('Setup says nothing is missing');
    await on(true); const p = await open(b, '/overview');
    await buttons(p, async (p, view, name) => {
      await press(p, view, name); await said(p).getByText('press RUN SETUP once').waitFor();
      await comp(p, 'NotDone', 'Buttons/Close', 'notDone').click(); await said(p).waitFor({ state: 'detached' });
    });
    await p.goto(L.url('/manual')); await L.settled(p); await manual(p);
    await press(p, 'Manual', 'Body/Mid/Service/Body/R2/MOff'); await said(p).waitFor();
    await comp(p, 'NotDone', 'Buttons/Setup', 'notDone').click(); await comp(p, 'Setup', 'Body/Left/Install/Body/R/Setup').waitFor();
    await L.setTags({ 'Line/Mode': 'Auto' });
    // What was there before still works: the line runs, and a fault shows and clears.
    await tagHolds('Line/Running', true);
    await L.setTags({ 'Faults/ConveyorJam': true }); await tagIs('Zones/Z8/Fault', true); await L.setTags({ 'Faults/ConveyorJam': false }); await tagIs('Zones/Z8/Fault', false);
    await L.call('sim.switchOff'); await kept();
  }]],
  ...OLD ? [] : [['before RUN SETUP every button works already', async b => {
    await on(true); const p = await open(b, '/overview');
    await buttons(p, async (p, view, name, want) => { await press(p, view, name); for (const [t, v] of Object.entries(want)) await tagHolds(t, v); });
    if (await said(p).count()) throw new Error('a button says it was not done'); await L.call('sim.switchOff'); await kept();
  }]],
  ['RUN SETUP adds what is missing, turns every row green and leaves the rest alone', async b => {
    const p = await open(b, '/setup');
    await press(p, 'Setup', 'Body/Left/Install/Body/R/Setup');
    await until('every row green', async () => { const c = (await json('admin?cmd=check')).check; if (!c.ok) throw new Error(c.items.filter(i => !i.ok).map(i => i.detail).join('; ')); return true; }, 60000, 1000);
    await tagIs('Line/JournalName', EDGE ? 'EdgeJournal' : 'MachineDemo');
    await kept();
  }],
  ['the upgrade replaced the parts list, and copying the user\'s own back keeps it', async b => {
    await partsAre(45, false);
    docker('rm', '-r', VIEW); docker('cp', '-r', ASIDE, VIEW); await over.scan(b); await partsAre(mine.parts, true);
    const shown = async () => { const p = await open(b, '/'), f = await until('the 3D frame', async () => p.frames().find(x => x.url().includes('/cell3d')));
      await until('the user\'s part in the cell', () => f.evaluate(() => !!window.__cellScene && !!window.__cellScene.getObjectByName('myPost')), 60000); await p.close(); };
    await shown();
    // It is the project's own now: still there after RUN SETUP and a restart.
    await L.call('setup.run'); await L.leave(); execFileSync('docker', ['restart', L.GATEWAY]); await until('the gateway back', async () => (await json('admin?cmd=version')).ok, 120000, 1000); await until('its tags back', async () => { await kept(); return true; }, 60000, 500);
    await partsAre(mine.parts, true); await shown();
  }],
  ['pressing it a second time changes nothing', async () => {
    const before = JSON.stringify((await rig({ configured: 'Config', deep: true })).result);
    await L.call('setup.run'); await kept();
    if (JSON.stringify((await rig({ configured: 'Config', deep: true })).result) !== before) throw new Error('Config was written again');
  }],
  ['after it the buttons work, and the line fills a pallet to the user\'s four layers', async b => {
    await on(true); const p = await open(b, '/overview');
    await buttons(p, async (p, view, name, want) => { await press(p, view, name); for (const [t, v] of Object.entries(want)) await tagHolds(t, v); });
    const want = 4 * await tag('Config/CasesPerLayer');
    await L.call('api.setSpeed', 10);
    await until(`a station full at ${want} cases`, async () => { for (const n of [1, 2]) { const [c, full] = await L.tags([`Pallet/Station${n}/CasesPlaced`, `Pallet/Station${n}/Complete`]);
      if (c > want) throw new Error(`${c} cases on a pallet of ${want}`); if (full && c === want) return true; } }, 150000, 200);
    await L.call('api.setSpeed', 2); await L.call('sim.switchOff'); await kept();
  }],
]);
