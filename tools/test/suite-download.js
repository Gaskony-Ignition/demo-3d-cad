// Download this project, the row on Setup: who gets the file, what is in it, and that another gateway can use it.
//
//   tools/test/run.sh download [<zip>]    tools/test/run.sh download-edge [<zip>]
//
// The file goes onto a second gateway, which this suite starts and removes; that half of it runs in a process of its own.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, spawnSync } = require('child_process');
const L = require('./lib.js');
const panel = require('./panel.js');
const over = require('./over.js');
const { until, comp, open, json } = L;
const EDGE = process.env.EDITION === 'edge', ROOT = path.join(__dirname, '..', '..');
const SECOND = process.env.DOWNLOADED;      // set: this is the run on the second gateway, and this is the file

const version = async () => (await json('admin?cmd=version')).version;
const row = p => comp(p, 'Setup', 'Body/Left/Download');
const says = async p => (await row(p).innerText()).replace(/\s+/g, ' ');
const log = () => execFileSync('docker', ['logs', L.GATEWAY], { encoding: 'utf8', maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(l => /projectdownload/.test(l));
const logged = re => until('the gateway\'s log to say ' + re, async () => log().some(l => re.test(l)), 15000);
const got = []; const catches = p => { p.on('download', d => got.push(d)); return p; };
const user = { name: 'plain', password: 'A1-' + crypto.randomBytes(12).toString('hex') };

// {name: hash} of a folder or a zip. What a gateway rewrites is taken out: white space, the order of a file list, who changed it last.
const contents = from => JSON.parse(execFileSync('python3', ['-I', '-c', `
import hashlib, json, os, sys, zipfile
src, out = sys.argv[1], {}
if os.path.isdir(src):
    files = dict((os.path.relpath(os.path.join(d, f), src), open(os.path.join(d, f), 'rb').read()) for d, _, fs in os.walk(src) for f in fs)
else:
    z = zipfile.ZipFile(src)
    if z.testzip(): sys.exit('damaged: ' + z.testzip())
    names = [n for n in z.namelist() if not n.endswith('/')]
    if len(names) != len(set(names)): sys.exit('a file is in the zip twice')
    files = dict((n, z.read(n)) for n in names)
for n, d in files.items():
    if '/testrig/' in n or n.startswith('.gaskony/'): continue        # the test gateway's own route; notes that are never shipped
    if n.split('/')[-1] in ('project.json', 'resource.json'):
        j = json.loads(d)
        for k in ('lastModification', 'lastModificationSignature'): j.get('attributes', {}).pop(k, None)
        if 'files' in j: j['files'].sort()
        if n == 'project.json': j = dict((k, v) for k, v in j.items() if v not in (None, ''))      # a gateway writes that there is no parent
        d = json.dumps(j, sort_keys=True).encode()
    out[n] = hashlib.sha256(d).hexdigest()
print(json.dumps(out))`, from], { encoding: 'utf8', maxBuffer: 1e8 }));
// The project under test as it was given to the gateway: the zip, or the working tree as the gateway script copies it.
function built() {
  if (process.env.UNDER_TEST) return contents(process.env.UNDER_TEST);
  const to = fs.mkdtempSync(path.join(os.tmpdir(), 'built-'));
  execFileSync('bash', ['-c', `git ls-files -z project | xargs -0 cp --parents -t "$1" && { [ "$2" != edge ] || tools/edge-build.sh "$1/project" >/dev/null; }`, '-', to, EDGE ? 'edge' : ''], { cwd: ROOT });
  const out = contents(path.join(to, 'project')); fs.rmSync(to, { recursive: true }); return out;
}
const differ = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(n => a[n] !== b[n]);
// Everything in the row is on the page, and no text of it is cut.
async function rowFits(p, when) {
  const bad = await row(p).evaluate(e => { const b = e.getBoundingClientRect(), d = document.scrollingElement, out = [];
    if (d.scrollHeight > innerHeight || d.scrollWidth > innerWidth) out.push('the page scrolls'); if (b.bottom > innerHeight || b.top < 0 || b.height < 40) out.push(`the row is at ${b.top} to ${b.bottom}`);
    for (const x of e.querySelectorAll('*')) { const q = x.getBoundingClientRect(); if (q.width && (q.top < b.top - 1 || q.bottom > b.bottom + 1 || q.right > b.right + 1) || x.clientHeight && x.scrollHeight > x.clientHeight + 1) out.push('cut: ' + x.textContent.slice(0, 40)); }
    return out; });
  if (bad.length) throw new Error(`${when}: ${bad.join('; ')}`);
}
async function signIn(p, who) {
  await comp(p, 'Setup', 'TopBar/User').click();
  if (who) { await p.locator('input[name=username]').fill(who.name); await p.keyboard.press('Enter'); await p.locator('input[name=password]').fill(who.password); await p.keyboard.press('Enter'); } else await L.idpLogin(p);
  await until('the button to offer the file', async () => /Download$/i.test(await says(p)), 30000);
}
const press = p => row(p).getByRole('button').click();
async function download(p, name) {
  const n = got.length; await press(p); await until('the file', async () => { if (got.length > n) return true; throw new Error(await says(p)); }, 60000);
  const to = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'download-')), name); await got[n].saveAs(to); return { file: to, name: got[n].suggestedFilename(), url: got[n].url() };
}
async function isTheProject(d) {
  const want = `${L.PROJECT}-v${await version()}.zip`; if (d.name !== want) throw new Error(`the file is called ${d.name}, not ${want}`);
  const has = contents(d.file), should = built();
  for (const n of ['LICENSE', 'NOTICE.md']) { if (has[n] !== crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, n))).digest('hex')) throw new Error(`${n} in the file is not the repo's`); delete has[n]; }
  const off = differ(has, should); if (Object.keys(should).length < 80 || off.length) throw new Error(`${off.length} of ${Object.keys(should).length} files differ: ${off.slice(0, 5)}`);
}

const first = [
  ['signed out, the row asks for a sign-in, and a press gives no file', async b => {
    const p = catches(await open(b, '/setup')); await panel.answer(p, /^check -> /);
    if (!/^Download this project \(v[\d.]+\) Sign in to download this project\./.test(await says(p))) throw new Error('the row says: ' + await says(p));
    await L.settled(p); await rowFits(p, 'signed out');
    // The button calls the gateway's own script before it goes to the sign-in, so this press asks for the file.
    await press(p); await p.locator('input[name=username]').waitFor(); await logged(/\(not signed in\) from \S+ asked for \S+ \S+: refused/);
    if (got.length) throw new Error('a file came');
  }],
  ['signed out, a page that says it is signed in gets no file', async b => {
    const p = catches(await open(b, '/setup')), sent = []; await p.goto('about:blank');
    p.on('websocket', w => w.on('framesent', f => sent.push(String(f.payload))));
    await p.addInitScript(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (d) { window.__socket = this; return send.call(this, d); }; });
    await p.goto(L.url('/setup')); await panel.answer(p, /^check -> /); await L.settled(p);
    const refused = () => log().filter(l => /refused/.test(l)).length, before = refused();
    const last = sent.filter(f => f.startsWith('sync:')).map(f => JSON.parse(f.slice(5)).sync).pop();
    await p.evaluate(n => window.__socket.send('sync:' + JSON.stringify({ sync: n, views: {}, page: {}, events: [], session: { props: { 'auth.authenticated': { $: ['qv', 0, Date.now()], $v: true } } } })), (last || 0) + 1);
    await until('the gateway to refuse that write', async () => /Write from Browser rejected: "auth\.authenticated"/.test(execFileSync('bash', ['-c', `docker logs ${L.GATEWAY} 2>&1 | grep 'Write from Browser rejected' || true`], { encoding: 'utf8' })), 15000);
    await press(p); await until('the refusal', async () => refused() > before, 15000); if (got.length) throw new Error('a file came');
  }],
  ['signed in, the file is this project, with its licence and notice, and it is on record', async b => {
    const p = catches(await open(b, '/setup')); await signIn(p); await panel.answer(p, /^check -> /); await L.settled(p); await rowFits(p, 'signed in');
    const d = await download(p, 'first.zip'); await isTheProject(d); await logged(/\]: admin from [\d.]+ asked for \S+ v[\d.]+: ok/);
    // Its address is of no use to anybody else.
    const r = await fetch(d.url), body = Buffer.from(await r.arrayBuffer()); if (body.subarray(0, 2).toString() === 'PK') throw new Error(`a stranger got the file from ${new URL(d.url).pathname}`);
    module.exports.file = d.file;
    for (let i = 2; i <= 3; i++) await download(p, `again${i}.zip`);
    await press(p); await until('the limit', async () => /You have taken 3 downloads in the last minute/.test(await says(p)));
  }],
  ...EDGE ? [] : [['a user with no role at all may download too', async b => {
    await L.rig({ addUser: [user.name, user.password] });
    const c = await b.newContext({ viewport: { width: 1366, height: 640 } }), p = catches(await c.newPage()); await p.goto(L.url('/setup')); await panel.answer(p, /^check -> /);
    await signIn(p, user); await isTheProject(await download(p, 'plain.zip')); await logged(/\]: plain from [\d.]+ asked for \S+ v[\d.]+: ok/);
  }]],
  ['the file works on another gateway', async () => {
    const file = module.exports.file; if (!file) throw new Error('there is no file');
    const slot = (process.env.TEST_SLOT || '') + '9', env = { ...process.env, TEST_SLOT: slot, TEST_PORT: '', GW_URL: '', DOWNLOADED: file, ONLY: '' };
    const gateway = (...a) => execFileSync(path.join(ROOT, 'tools/test/gateway.sh'), a, { cwd: ROOT, env, encoding: 'utf8' }).trim();
    try {
      // On Edge the file is unzipped as the project; a standard gateway takes it through Import Project, over an older version.
      env.GW_URL = gateway('up', EDGE ? 'edge' : 'standard', EDGE ? file : gateway('published', '1.20.4', 'standard')).split('\n').pop();
      const r = spawnSync('node', [__filename], { env, encoding: 'utf8' }); console.log(r.stdout.trim().replace(/^/gm, '      ')); if (r.status) throw new Error('on the second gateway: ' + (r.stderr || 'see above'));
    } finally { gateway('down'); }
  }],
];
const second = [
  ['the downloaded file goes in', async b => {
    if (!EDGE) await over.importProject(b, SECOND);
    const want = JSON.parse(execFileSync('unzip', ['-p', SECOND, 'project.json'], { encoding: 'utf8' })).title.match(/v([\d.]+)/)[1];
    await until(`version ${want}`, async () => { const v = await version(); if (v !== want) throw new Error(v); return true; }, 60000, 500);
  }],
  ['RUN SETUP makes the rest, and the 3D cell runs', async b => {
    const p = await open(b, '/setup'); await comp(p, 'Setup', 'Body/Left/Install/Body/R/Setup').click(); await panel.answer(p, /^setup -> OK/, 90000);
    await until('the robot at work', async () => ['Picking', 'Placing'].includes((await L.state()).robot.state), 30000);
    await p.goto(L.url('/')); const f = await until('the 3D frame', async () => p.frames().find(x => x.url().includes('/cell3d'))); await until('live', async () => /^live from/.test(await f.locator('#linktext').innerText()), 60000);
  }],
  ['and gives the same file in its turn', async b => {
    const p = catches(await open(b, '/setup')); await signIn(p); await isTheProject(await download(p, 'second.zip'));
  }],
];
L.run(SECOND ? 'download-second' : 'download', SECOND ? second : first);
