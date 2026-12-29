// An upgrade as a person does it: a gateway running the published 1.19.3, set up and then
// made its own (other dimensions, tags pointed elsewhere, an alarm retuned, a tag added),
// gets the new version put over it. Before RUN SETUP every operator button works or says
// what to do; after it everything works and nothing the user changed has moved.
//
//   tools/test/run.sh upgrade [<new zip>]        a standard gateway, through its own Import Project page
//   tools/test/run.sh upgrade-edge [<new zip>]   Edge, by replacing the project folder (docs/EDGE.md)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lib.js');
const { until, comp, open, tag, tagIs, tagHolds, rig, json } = L;

const ROOT = path.join(__dirname, '..', '..');
const NEW = process.env.NEW_ZIP;                       // absent: the working tree
const EDGE = process.env.EDITION === 'edge';
const env = Object.fromEntries(fs.readFileSync(path.join(__dirname, '.gateway', 'env'), 'utf8').trim().split('\n').map(l => l.split('=')));
const version = async () => (await json('admin?cmd=version')).version;
const press = async (p, view, name) => { const c = comp(p, view, name); await until(`${name} to be enabled`, () => c.isEnabled()); await c.click(); };

// What this user changed. Values first, then where two tags read from.
const VALUES = { 'Config/Layers': 4, 'Config/CaseH_mm': 260, 'Line/SimSpeed': 2 };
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
  ['1.19.3 is set up, and the user makes it their own', async () => {
    if (await version() !== '1.19.3') throw new Error(`the gateway runs ${await version()}, not the published 1.19.3`);
    await L.call('setup.run');
    // 1.19.3 leaves the journal's name empty on about one new gateway in twenty (gate/flakes.md). That gateway
    // is upgraded too, so the name is emptied here every time and RUN SETUP of the new version has to mend it.
    await until('1.19.3 set up', async () => { const red = (await json('admin?cmd=check')).check.items.filter(i => !i.ok && !/JournalName reads ''/.test(i.detail));
      if (red.length) throw new Error(red.map(i => i.key + ': ' + i.detail).join('; ')); return true; }, 60000, 1000);
    await rig({ configure: { tags: [{ name: 'MyPlc', tagType: 'Folder', tags: [{ name: 'PalletWidth', tagType: 'AtomicTag', valueSource: 'memory', dataType: 'Int4', value: 1165 }] }], policy: 'o' } });
    await rig({ configure: { parent: 'Line', tags: [{ name: 'MyOwnNote', tagType: 'AtomicTag', valueSource: 'memory', dataType: 'String', value: 'keep me' }], policy: 'o' } });
    for (const [t, c] of Object.entries(POINTED)) { const i = t.lastIndexOf('/'); await rig({ configure: { parent: t.slice(0, i), tags: [{ name: t.slice(i + 1), ...c }], policy: 'm' } }); }
    const alarms = (await config(RETUNED)).alarms; alarms[0].setpointA = LIMIT;
    await rig({ configure: { parent: 'Safety', tags: [{ name: RETUNED.split('/')[1], alarms }], policy: 'm' } });
    await L.setTags({ ...VALUES, 'Line/JournalName': '' });
    mine.sources = JSON.stringify(await sources());
    if (!/reference/.test(mine.sources) || !/expr/.test(mine.sources)) throw new Error('the tags were not pointed elsewhere: ' + mine.sources);
    await until('the user\'s gateway', async () => { await kept(); return true; });
  }],
  ['the new version goes over it', async b => {
    if (EDGE) { execFileSync(path.join(ROOT, 'tools/test/gateway.sh'), ['deploy', ...(NEW ? [NEW] : [])], { cwd: ROOT }); }
    else {
      const zip = execFileSync(path.join(ROOT, 'tools/test/gateway.sh'), ['zip', ...(NEW ? [NEW] : [])], { cwd: ROOT, encoding: 'utf8' }).trim();
      await importProject(b, zip);
    }
    const want = JSON.parse(fs.readFileSync(path.join(ROOT, 'project', 'project.json'), 'utf8')).title.match(/v([\d.]+)/)[1];
    await until(`version ${want}`, async () => { const v = await version(); if (v !== want) throw new Error(v); return true; }, 60000, 500);
    await until('its tags back', async () => { await kept(); return true; }, 60000, 500);
  }],
  ['before RUN SETUP every button that needs a new tag says that Setup must be run', async b => {
    if ((await json('admin?cmd=check')).check.ok) throw new Error('Setup says nothing is missing');
    const p = await open(b, '/overview');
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
    await kept();
  }],
  ['RUN SETUP adds what is missing, turns every row green and leaves the rest alone', async b => {
    const p = await open(b, '/setup');
    await press(p, 'Setup', 'Body/Left/Install/Body/R/Setup');
    await until('every row green', async () => { const c = (await json('admin?cmd=check')).check; if (!c.ok) throw new Error(c.items.filter(i => !i.ok).map(i => i.detail).join('; ')); return true; }, 60000, 1000);
    await tagIs('Line/JournalName', EDGE ? 'EdgeJournal' : 'MachineDemo');
    await kept();
  }],
  ['pressing it a second time changes nothing', async () => {
    const before = JSON.stringify((await rig({ configured: 'Config', deep: true })).result);
    await L.call('setup.run'); await kept();
    if (JSON.stringify((await rig({ configured: 'Config', deep: true })).result) !== before) throw new Error('Config was written again');
  }],
  ['after it the buttons work, and the line fills a pallet to the user\'s four layers', async b => {
    const p = await open(b, '/overview');
    await buttons(p, async (p, view, name, want) => { await press(p, view, name); for (const [t, v] of Object.entries(want)) await tagHolds(t, v); });
    const want = 4 * await tag('Config/CasesPerLayer');
    await L.call('api.setSpeed', 10);
    await until(`a station full at ${want} cases`, async () => { for (const n of [1, 2]) { const [c, full] = await L.tags([`Pallet/Station${n}/CasesPlaced`, `Pallet/Station${n}/Complete`]);
      if (c > want) throw new Error(`${c} cases on a pallet of ${want}`); if (full && c === want) return true; } }, 150000, 200);
    await L.call('api.setSpeed', 2); await kept();
  }],
]);

// Config, Platform, Projects, Import Project, as on the gateway's own page.
async function importProject(b, zip) {
  const pg = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  await pg.goto(`${L.BASE}/web/home`);
  const login = pg.getByText('Log In', { exact: true }).first();
  // A new gateway lays one or two notices over the page first.
  await until('Log In to be free to press', async () => {
    for (const t of ['Agree & Close', 'start from scratch']) { const x = pg.locator(`button:has-text("${t}")`).first(); if (await x.isVisible()) await x.click({ timeout: 2000 }).catch(() => {}); }
    return login.click({ timeout: 1000 }).then(() => true, () => false);
  }, 90000);
  await pg.locator('input[name=username]').fill(env.GATEWAY_ADMIN_USERNAME); await pg.keyboard.press('Enter');
  await pg.locator('input[name=password]').fill(env.GATEWAY_ADMIN_PASSWORD); await pg.keyboard.press('Enter');
  await pg.getByText('Platform', { exact: true }).first().click(); await pg.getByText('Projects', { exact: true }).first().click();
  await pg.locator('button:has-text("Import Project")').click();
  const m = pg.locator('.MuiModal-root').last();
  await m.locator('#project-file-id-input').setInputFiles(zip);
  const name = m.locator('#project-name-id-input'); await name.fill(''); await name.pressSequentially(L.PROJECT);
  await m.locator('#allow-overwrite-id').click();
  const go = m.locator('button:has-text("Import")').last(); await until('Import to be enabled', () => go.isEnabled()); await go.click();
  await m.waitFor({ state: 'detached', timeout: 120000 });
  // The gateway's own web page logs errors of its own; they are not this project's.
  L.expectError(/./); await pg.close();
}
