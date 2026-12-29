// The WebDev routes and the script library's entry points, called the way another
// program or the Designer's Script Console would.
//
//   node tools/test/suite-routes.js http://localhost:8588
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');
const { until, tag, tagIs, tagHolds, call, web, json, fresh } = L;

const RES = path.join(__dirname, '..', '..', 'project', 'com.inductiveautomation.webdev', 'resources');
const tests = [];
const test = (name, fn) => tests.push([name, async () => { await fresh(); await fn(); }]);
const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`); };
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const fails = async (what, fn, says) => { let m = ''; try { await fn(); } catch (e) { m = e.message; } if (!m.includes(says)) throw new Error(`${what}: ${m || 'it was accepted'}, wanted "${says}"`); };

test('admin reads: state, status, version, check, faults, alarms, scene', async () => {
  const s = await json('admin?cmd=state');
  same('state keys', ['line', 'robot', 'pallets', 'conv', 'safety', 'faults', 'zones', 'config', 'quality', 'geometry', 'infeed', 'sceneRev'].filter(k => !(k in s)), []);
  same('zones', s.zones.length, 8); same('quality', s.quality.ok, true); if (!s.sceneRev) throw new Error('no sceneRev');
  same('status', typeof (await json('admin?cmd=status')).status.robot.state, 'string');
  const version = /VERSION = "([^"]+)"/.exec(fs.readFileSync(path.join(RES, '../../ignition/script-python/MachineDemo/plant/code.py'), 'utf8'))[1];
  same('version', (await json('admin?cmd=version')).version, version);
  same('check', (await json('admin?cmd=check')).check.ok, true); same('faults', (await json('admin?cmd=faults')).faults.length, 5);
  same('scene', JSON.stringify((await json('admin?cmd=scene')).scene.parts.map(p => p.name)), JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, '../../src/cell3d/scene.json'))).parts.map(p => p.name)));
  await call('api.setFault', 'ConveyorJam', true);
  await until('the jam in ?cmd=alarms', async () => (await json('admin?cmd=alarms')).alarms.some(a => /Jam/.test(a.name)));
  same('alarmcheck', (await json('admin?cmd=alarmcheck&tag=Faults/ConveyorJam')).value.toLowerCase(), 'true');
});
test('admin refuses every write, by every verb, and leaves the tag alone', async () => {
  for (const cmd of ['setup', 'fix', 'fault', 'clear', 'reset', 'speed', 'mode', 'jog', 'guards'])
    for (const method of ['GET', 'POST']) same(`${method} ${cmd}`, (await fetch(web(`admin?cmd=${cmd}&name=ConveyorJam&value=Manual&on=1`), { method })).status, 405);
  for (const method of ['PUT', 'DELETE', 'PATCH']) same(method, (await fetch(web('admin?cmd=fault'), { method })).status, 405);
  same('unknown', (await fetch(web('admin?cmd=nonsense'))).status, 400);
  await tagHolds('Faults/ConveyorJam', false); await tagIs('Line/Mode', 'Auto');
});
test('lib serves the vendored files, byte for byte', async () => {
  for (const [f, file, type] of [['three', 'three.min.js', 'javascript'], ['three-hd', 'three-hd.min.js', 'javascript'], ['occt', 'occt-import-js.js', 'javascript'], ['occt-wasm', 'occt-import-js.wasm', 'application/wasm']]) {
    const r = await fetch(web('lib?f=' + f)); if (!r.headers.get('content-type').includes(type)) throw new Error(`${f} is served as ${r.headers.get('content-type')}`);
    same(f, md5(Buffer.from(await r.arrayBuffer())), md5(fs.readFileSync(path.join(RES, 'lib', file))));
  }
  same('probe', (await json('lib?f=probe')).candidates.some(c => c.exists), true); same('unknown', (await json('lib?f=../admin')).ok, false);
});
test('cad serves the built-in model and nothing outside it', async () => {
  const list = await json('cad?f=list'); same('parts', list.parts.length, 7);
  for (const p of list.parts) same(p, md5(Buffer.from(await (await fetch(web('cad?f=' + p))).arrayBuffer())), md5(fs.readFileSync(path.join(RES, 'cad', p + '.stl'))));
  for (const q of ['f=../lib/three.min.js', 'model=../../projects&f=list', 'model=nope&f=list', 'model=.&f=list']) same(q, (await json('cad?' + q)).ok, false);
  same('alarms', (await json('cad?f=alarms')).key, 'CadPart');
});
test('cad takes part names for a STEP model only', async () => {
  const post = (q, body) => fetch(web('cad?' + q), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json());
  same('no model', (await post('f=parts', ['a'])).ok, false); same('unknown model', (await post('f=parts&model=nope', ['a'])).ok, false);
  same('another write', (await post('f=delete&model=x', [])).ok, false);
});

// The Script Console's calls (README, "Driving it in a meeting").
test('api.setFault, reset', async () => {
  await call('api.setFault', 'vacuumlow', true); await tagHolds('Faults/VacuumLow', true); await tagIs('Robot/Fault', true);
  await call('api.reset'); await tagHolds('Faults/VacuumLow', false); await tagIs('Robot/Fault', false);
  await fails('an unknown fault', () => call('api.setFault', 'Nope', true), 'no such fault');
});
test('api.setSpeed, setMode', async () => {
  same('speed', (await call('api.setSpeed', 2)).speed, 2); await tagHolds('Line/SimSpeed', 2); same('clamped', (await call('api.setSpeed', 99)).speed, 10);
  await fails('a word', () => call('api.setSpeed', 'fast'), 'speed must be a number');
  await call('api.setMode', 'manual'); await tagHolds('Line/Mode', 'Manual'); await tagHolds('Line/Running', false);
  await call('api.setMode', 'auto'); await tagHolds('Line/Mode', 'Auto'); await tagIs('Line/Running', true); await fails('a wrong mode', () => call('api.setMode', 'x'), 'Auto or Manual');
});
test('api.setJog, setGuards', async () => {
  await call('api.setMode', 'Manual'); const from = await until('the lift', async () => await tag('Robot/Lift_mm') > 100 && await tag('Robot/Lift_mm'));
  await call('api.setJog', 'down', true); await until('the lift lower', async () => await tag('Robot/Lift_mm') < from - 40);
  await call('api.setGuards', false); const n = await call('sim.ticks'); await until('the axis to stop', async () => await call('sim.ticks') >= n + 4);
  await tagHolds('Robot/Lift_mm', await tag('Robot/Lift_mm')); await call('api.setJog', 'down', false); await tagHolds('Robot/JogDown', false);
  await call('api.setGuards', true); await tagHolds('Safety/GuardsClosed', true); await fails('sideways', () => call('api.setJog', 'left', true), 'up or down');
});
test('api.setGeometry, geometryPresets, faults, status, state', async () => {
  for (const p of await call('api.geometryPresets')) {
    const want = (await call('api.setGeometry', p.name)).values; same(p.name + ' cases a layer', await tag('Config/CasesPerLayer'), want.casesPerLayer); same(p.name + ' case height', await tag('Config/CaseH_mm'), want.caseH_mm);
    await until(p.name + ' within reach', async () => { const g = (await L.state()).geometry; return g.reach.ok && g.casesPerPallet === want.casesPerLayer * want.layers; });
  }
  await fails('an unknown preset', () => call('api.setGeometry', 'x'), 'no such geometry preset');
  same('faults', (await call('api.faults')).length, 5); same('status', (await call('api.status')).provider.length > 0, true); same('state', (await call('api.state')).ok, true);
});
test('setup.fix repairs each row by itself', async () => {
  for (const key of ['tagProvider', 'tags', 'udt', 'config', 'alarms', 'database', 'journal', 'simulation']) await call('setup.fix', key);
  await until('every row green', async () => (await json('admin?cmd=check')).check.ok, 40000, 1000);
});

L.run('routes', tests);
