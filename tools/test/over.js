// Put the version under test over the one that is on the gateway, the way a person does: Import
// Project on a standard gateway, the project folder replaced on Edge (docs/EDGE.md).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lib.js');

const ROOT = path.join(__dirname, '..', '..');
const NEW = process.env.NEW_ZIP ? [process.env.NEW_ZIP] : [];       // none: the working tree
const gateway = (...args) => execFileSync(path.join(ROOT, 'tools/test/gateway.sh'), args, { cwd: ROOT, encoding: 'utf8' }).trim();

module.exports = over;
module.exports.importProject = importProject;
module.exports.scan = scan;
async function over(b) {
  if (process.env.EDITION === 'edge') { await L.leave(); gateway('deploy', ...NEW); } else await importProject(b, gateway('zip', ...NEW));
  const meta = NEW.length ? execFileSync('unzip', ['-p', NEW[0], 'project.json'], { encoding: 'utf8' }) : fs.readFileSync(path.join(ROOT, 'project', 'project.json'), 'utf8');
  const want = JSON.parse(meta).title.match(/v([\d.]+)/)[1];
  await L.until(`version ${want}`, async () => { const v = (await L.json('admin?cmd=version')).version; if (v !== want) throw new Error(v); return true; }, 60000, 500);
}

// Config, Platform, Projects, on the gateway's own page, signed in.
async function projects(b) {
  const pg = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  await pg.goto(`${L.BASE}/web/home`);
  const login = pg.getByText('Log In', { exact: true }).first();
  // A new gateway lays one or two notices over the page first.
  await L.until('Log In to be free to press', async () => {
    for (const t of ['Agree & Close', 'start from scratch']) { const x = pg.locator(`button:has-text("${t}")`).first(); if (await x.isVisible()) await x.click({ timeout: 2000 }).catch(() => {}); }
    return login.click({ timeout: 1000 }).then(() => true, () => false);
  }, 90000);
  await L.idpLogin(pg);
  await pg.getByText('Platform', { exact: true }).first().click(); await pg.getByText('Projects', { exact: true }).first().click();
  return pg;
}
async function importProject(b, zip) {
  const pg = await projects(b);
  await pg.locator('button:has-text("Import Project")').click();
  const m = pg.locator('.MuiModal-root').last();
  await m.locator('#project-file-id-input').setInputFiles(zip);
  const name = m.locator('#project-name-id-input'); await name.fill(''); await name.pressSequentially(L.PROJECT);
  await m.locator('#allow-overwrite-id').click();
  const go = m.locator('button:has-text("Import")').last(); await L.until('Import to be enabled', () => go.isEnabled()); await go.click();
  await m.waitFor({ state: 'detached', timeout: 120000 });
  // The gateway's own web page logs errors of its own; they are not this project's.
  L.expectError(/./); await pg.close();
}
// Scan File System on the same page, after files were changed by hand.
async function scan(b) {
  const pg = await projects(b); await pg.getByText('Scan File System', { exact: true }).first().click();
  const m = pg.locator('.MuiModal-root').last(); await m.locator('button:has-text("Scan File System")').click(); await m.waitFor({ state: 'detached', timeout: 60000 }); L.expectError(/./); await pg.close();
}
