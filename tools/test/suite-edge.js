// The Edge build on Ignition Edge: CAD upload and STEP from the page, where a model is
// kept, and that it outlives a restart and an upgrade of the project. Needs the gateway
// tools/test/gateway.sh started, because it restarts it. The two halves of
// suite-models.js that Edge could differ on run here too (run.sh edge).
//
//   EDITION=edge MHD_PROJECT=Edge node tools/test/suite-edge.js http://localhost:8588
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lib.js');
const { until, comp, open, web, json } = L;

const ROOT = path.join(__dirname, '..', '..');
const STEP = fs.readFileSync(path.join(__dirname, 'fixtures', 'bracket.step'));
const inGateway = (...cmd) => execFileSync('docker', ['exec', L.GATEWAY, ...cmd], { encoding: 'utf8' });
const PARTS = 'base_plate,pin,post';

async function shownParts(b) {
  const p = await open(b, '/cad');
  const pick = comp(p, 'CadModel', 'HeaderSlot/Header/ModelPick'); await pick.click(); await p.getByText('bracket (STEP)').or(p.getByText('bracket  (STEP)')).last().click();
  const f = await until('the STEP model in the viewer', async () => { const x = p.frames().find(y => y.url().includes('model=bracket')); return x && await x.evaluate(() => !!window.__cad).catch(() => false) && x; }, 60000);
  const parts = (await f.evaluate(() => window.__cad.parts())).sort().join(), kind = await f.evaluate(() => window.__cad.kind);
  await p.close();
  if (kind !== 'step' || parts !== PARTS) throw new Error(`the viewer shows ${kind} ${parts}`);
}
const stored = async () => { const got = Buffer.from(await (await fetch(web('cad?model=bracket&f=model'))).arrayBuffer()); if (!got.equals(STEP)) throw new Error('the stored STEP file is not the one uploaded'); };

// This script stands still while the gateway restarts, so its first request afterwards can go out on
// a connection that died with the old one.
const back = () => until('the gateway back', async () => (await json('admin?cmd=version')).ok, 120000, 1000);

L.run('edge', [
  ['this is Edge, with no database and its own journal', async () => {
    const items = (await json('admin?cmd=check')).check.items, d = k => items.find(i => i.key === k).detail;
    if (!/not applicable on this edition/.test(d('database'))) throw new Error('database: ' + d('database'));
    if (!/Edge's own journal/.test(d('journal'))) throw new Error('journal: ' + d('journal'));
    if ((await json('admin?cmd=version')).provider !== 'edge') throw new Error('the project is not on the edge tag provider');
  }],
  ['a STEP file uploaded from the page is read, shown by part and stored unchanged', async b => {
    const p = await open(b, '/cad');
    await comp(p, 'CadModel', 'HeaderSlot/Header/ManageModels').click();
    await comp(p, 'CadModels', 'Upload', 'cadModels').locator('input[type=file]').setInputFiles({ name: 'bracket.step', mimeType: 'application/octet-stream', buffer: STEP });
    await until('stored', async () => /bracket (stored|replaced) - STEP/.test(await comp(p, 'CadModels', 'Status', 'cadModels').innerText()), 30000);
    await p.close(); await stored(); await shownParts(b);
    if (!inGateway('ls', 'data/machine-demo-cad/bracket').includes('model.step')) throw new Error('it is not in data/machine-demo-cad');
  }],
  ['it is still there after a restart of the gateway', async b => {
    await L.leave(); execFileSync('docker', ['restart', L.GATEWAY]); await back();
    await stored(); await shownParts(b);
  }],
  ['it is still there after the project folder is replaced, as an upgrade does', async b => {
    await L.leave(); execFileSync(path.join(ROOT, 'tools/test/gateway.sh'), ['deploy'], { cwd: ROOT }); await back();
    await stored(); await shownParts(b);
  }],
  ['a gateway backup does not carry it', async () => {
    inGateway('./gwcmd.sh', '-b', '/tmp/check.gwbk');
    const names = execFileSync('bash', ['-c', `f=$(mktemp) && docker exec ${L.GATEWAY} cat /tmp/check.gwbk > $f && unzip -Z1 $f; rm -f $f`], { encoding: 'utf8', maxBuffer: 1e8 });
    if (!/projects\/Edge\//.test(names)) throw new Error('the backup does not hold the project either: nothing was proved');
    if (/machine-demo-cad/.test(names)) throw new Error('the backup carries uploads now: docs/EDGE.md and docs/CAD-VIEWER.md say it does not');
  }],
  ['no text in the header of any page is cut off, signed out and signed in', async b => {
    const p = await open(b, '/overview'); await L.headersFit(p, 'signed out');
    await p.goto(L.url('/overview')); await L.settled(p); await comp(p, 'Overview', 'TopBar/User').click(); await p.locator('input[name=username]').waitFor(); await L.idpLogin(p);
    await until('the user in the header', async () => /admin/.test(await comp(p, 'Overview', 'TopBar/User').innerText())); await L.headersFit(p, 'signed in');
  }],
]);
