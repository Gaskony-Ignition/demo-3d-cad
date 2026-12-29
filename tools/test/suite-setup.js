// A gateway that has never seen the demo: the opening page says what to do, one press
// of RUN SETUP does it, and nothing else is needed. Run it on a fresh gateway; every
// other suite is run after it.
//
//   node tools/test/suite-setup.js http://localhost:8588
const L = require('./lib.js');
const { until, json, comp, open, tag } = L;
const EDGE = process.env.EDITION === 'edge';

const tests = [
  ['the opening page is the 3D cell, and says to run Setup', async b => {
    if ((await json('admin?cmd=check')).check.ok) throw new Error('this gateway is already set up: use a fresh one');
    const p = await open(b, '/'), f = await until('the 3D frame', async () => p.frames().find(x => x.url().includes('/cell3d')));
    await until('NOT SET UP YET', async () => /NOT SET UP YET . open SETUP/.test(await f.locator('#qualitytext').innerText()), 60000);
    await comp(p, 'Cell3D', 'HeaderSlot/Header/Nav/NavSetup').click();
    await comp(p, 'Setup', 'Body/Left/Install/Body/R/Setup').waitFor();
    await p.close();
  }],
  ['before RUN SETUP nothing says that it worked', async b => {
    const p = await open(b, '/setup'); await comp(p, 'Setup', 'Body/Left/Install/Body/R/Reset').click();
    await until('reset -> FAILED', async () => { const t = await comp(p, 'Setup', 'Body').innerText(); if (/reset -> OK/.test(t)) throw new Error('reset -> OK, with no tags at all'); return /reset -> FAILED/.test(t); });
    for (const c of [['api.reset'], ['api.setFault', 'ConveyorJam', true], ['api.setMode', 'Manual'], ['api.setSpeed', 2], ['api.setJog', 'up', true], ['api.setGuards', false], ['api.setGeometry', 'default'], ['cad.simRaise', 'base', 'High']]) {
      let said = ''; try { await L.call(...c); } catch (e) { said = e.message; }
      if (!/RUN SETUP/.test(said)) throw new Error(`${c[0]} with no tags: ${said || 'it said it worked'}`);
    }
    await comp(p, 'Setup', 'Body/Right/Faults/Body/FaultConveyorJam/B/Inj').click(); await p.locator('#popup-notDone').getByText('press RUN SETUP once').waitFor();
    await p.close();
  }],
  ['one press of RUN SETUP and every row is green', async b => {
    const p = await open(b, '/setup');
    await comp(p, 'Setup', 'Body/Left/Install/Body/R/Setup').click();
    await until('setup -> OK', async () => (await p.locator('body').innerText()).includes('setup -> OK'), 60000);
    const c = await until('every row green', async () => { const x = (await json('admin?cmd=check')).check; if (!x.ok) throw new Error(x.items.filter(i => !i.ok).map(i => i.detail).join(' | ')); return x; }, 40000, 1000);
    const journal = await tag('Line/JournalName'), db = c.items.find(i => i.key === 'database').detail;
    if (!journal || (!EDGE && journal !== 'MachineDemo')) throw new Error(`the journal name is "${journal}"`);
    // The name is in the tag's own configuration, so that it cannot be lost when the provider loads it again.
    const own = (await L.rig({ configured: 'Line/JournalName' })).result.value;
    if (own !== journal) throw new Error(`Line/JournalName is configured as "${own}"`);
    if (EDGE !== /not applicable/.test(db)) throw new Error('database: ' + db);
    await until('the robot at work', async () => ['Picking', 'Placing'].includes((await L.state()).robot.state));
    await p.close();
  }],
];
L.run('setup', tests);
