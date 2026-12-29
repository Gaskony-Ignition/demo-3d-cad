// The pictures in docs/looks and docs/img, from a running gateway with Setup done.
//
//   node tools/shots.js <gateway-url> looks|readme
const path = require('path');
const L = require('./test/lib.js');
const { until, comp, open } = L;
const { chromium } = require('playwright');
const SET = process.argv.includes('readme') ? 'readme' : 'looks';
const OUT = path.join(__dirname, '..', 'docs', SET === 'looks' ? 'looks' : 'img');

const frame = (p, part) => until(part + ' frame', async () => p.frames().find(f => f.url().includes('/' + part)), 60000);
// Go by the nav bar, so that the session keeps the theme it was given on Setup.
async function go(p, theme, tab) {
  await p.goto(L.url('/setup')); await L.settled(p);
  const n = { 'dark-cool': 'Themes/ThemeDarkCool', 'light-cool': 'Themes2/ThemeLightCool' }[theme];
  await comp(p, 'Setup', 'Body/Side/Speed/Body/' + n).click();
  await until('theme ' + theme, () => p.evaluate(t => document.querySelector('link[href*="/themes/"]').href.includes(t + '.css'), theme));
  await comp(p, 'Setup', 'TopBar/Nav/' + tab).click();
  await L.settled(p);
}
async function cell(p, theme, camera, hd) {
  await go(p, theme, 'NavCell3d');
  if (hd) await comp(p, 'Cell3D', 'HeaderSlot/Header/HdToggle').click();
  const f = await until('the cell', async () => { const x = p.frames().find(y => y.url().includes('/cell3d') && y.url().includes('quality=hd') === !!hd); return x && await x.evaluate(() => !!window.__cellCamera && document.getElementById('statepill').textContent.length > 1).catch(() => false) && x; }, 90000);
  await f.getByRole('button', { name: camera, exact: true }).click({ timeout: 90000 });
  let last = ''; await until('the camera to rest', async () => { const n = await f.evaluate(() => window.__cellCamera.position.toArray().map(v => v.toFixed(2)).join()), same = n === last; last = n; return same; }, 120000, 1500);
  return f;
}
const snap = async (p, name, type = 'png') => { await p.mouse.move(700, 30); await p.screenshot({ path: path.join(OUT, name + '.' + (type === 'png' ? 'png' : 'jpg')), type, ...(type === 'jpeg' ? { quality: 84 } : {}), timeout: 120000 }); console.log(name); };
// The arm down over a pallet with cases in the cups, so that the picture shows it at work.
const placing = () => until('a case on its way to station 1', async () => { const s = await L.state(); return s.robot.grip && s.robot.state === 'Placing' && s.pallets[0].cases >= 27 && s.pallets[0].cases < 55; }, 240000, 150);

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await L.fresh();
  if (SET === 'looks') {
    for (const [name, theme, hd, size] of [['robot-hd-dark', 'dark-cool', 1], ['robot-hd-light', 'light-cool', 1], ['robot-std-dark', 'dark-cool', 0], ['robot-std-light', 'light-cool', 0], ['robot-hd-1920-dark', 'dark-cool', 1, [1920, 1080]]]) {
      const p = await open(b, '/setup', size); await cell(p, theme, 'Robot', hd); await placing(); await snap(p, name + '-looks'); await p.close();
    }
    for (const [tab, name] of [['NavOverview', 'overview'], ['NavCad', 'cad']]) for (const t of ['dark', 'light']) {
      const p = await open(b, '/setup'); await go(p, t + '-cool', tab);
      if (tab === 'NavCad') { const f = await frame(p, 'cadview'); await f.waitForFunction(() => window.__cad); await f.locator('#info').waitFor(); }
      await snap(p, `${name}-${t}-looks`); await p.close();
    }
  } else {
    const c = await b.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 });
    const make = async () => { const p = await c.newPage(); await p.goto(L.url('/setup')); await L.settled(p); return p; };
    let p = await make(); await cell(p, 'dark-cool', 'Overview', 1); await placing(); await snap(p, 'final-3d-overview', 'jpeg'); await p.close();
    p = await make(); await cell(p, 'dark-cool', 'Robot', 1); await placing(); await snap(p, 'final-3d-robot', 'jpeg');
    await L.call('api.setFault', 'RobotAxisFault', true); await L.call('api.setFault', 'ConveyorJam', true);
    const f = await frame(p, 'cell3d'); await f.locator('#faultbanner.show').waitFor({ timeout: 60000 }); await snap(p, 'final-3d-fault', 'jpeg'); await p.close();
    await L.call('api.setFault', 'ConveyorJam', false);
    p = await make(); await go(p, 'dark-cool', 'NavCad'); const g = await frame(p, 'cadview'); await until('two alarms', () => g.evaluate(() => window.__cad && window.__cad.alarms().length === 2).catch(() => false), 60000);
    await snap(p, 'final-cad-alarms', 'jpeg'); await p.close(); await L.fresh();
  }
  await b.close();
})();
