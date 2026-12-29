// Moving about: the nav bar on every page, every other link between pages, the theme
// menus and buttons. Nothing here writes a tag, so it can run beside another suite.
//
//   node tools/test/suite-nav.js http://localhost:8588
const L = require('./lib.js');
const { until, comp, open } = L;

const press = (p, view, name, popup) => comp(p, view, name, popup).click();
const trim = u => new URL(u).pathname.replace(/\/$/, '');
const at = (p, route) => until(`the page ${route}`, () => trim(p.url()) === trim(L.url(route)));

const NAV = { NavCell3d: '/', NavCad: '/cad', NavOverview: '/overview', NavManual: '/manual', NavAlarms: '/alarms', NavSetup: '/setup' };
const PAGES = { '/': ['Cell3D', 'HeaderSlot/Header/Nav'], '/cad': ['CadModel', 'HeaderSlot/Header/Nav'], '/overview': ['Overview', 'TopBar/Nav'],
  '/manual': ['Manual', 'TopBar/Nav'], '/alarms': ['Alarms', 'TopBar/Nav'], '/setup': ['Setup', 'TopBar/Nav'] };
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

for (const [route, [view, nav]] of Object.entries(PAGES)) {
  test(`nav bar on ${route}: every tab, by click and by key`, async b => {
    const p = await open(b, route);
    const tabs = Object.entries(NAV);
    for (let i = 0; i < tabs.length; i++) {
      const [tab, to] = tabs[i];
      if (to === route) continue;
      // Alternate click, Enter and Space, so each way in is used on every page.
      if (i % 3 === 0) await press(p, view, `${nav}/${tab}`);
      else { await comp(p, view, `${nav}/${tab}`).focus(); await p.keyboard.press(i % 3 === 1 ? 'Enter' : 'Space'); }
      await at(p, to);
      await comp(p, ...PAGES[to]).waitFor();
      await p.goBack(); await at(p, route); await comp(p, view, nav).waitFor();
    }
  });
}
test('the old address /cell3d still opens the 3D cell', async b => {
  const p = await open(b, '/cell3d'); await comp(p, 'Cell3D', 'Body/Cell3D').waitFor(); });

const THEMES = { 'Dark': 'dark', 'Dark cool': 'dark-cool', 'Dark warm': 'dark-warm', 'Light': 'light', 'Light cool': 'light-cool', 'Light warm': 'light-warm' };
const sheet = p => p.evaluate(() => document.querySelector('link[href*="/data/perspective/themes/"]').href.match(/themes\/([^/]+)\.css/)[1]);
for (const view of ['Overview', 'Manual', 'Alarms', 'Setup']) {
  test(`theme menu on ${view}`, async b => {
    const p = await open(b, '/' + view.toLowerCase());
    for (const label of view === 'Overview' ? Object.keys(THEMES) : ['Light cool', 'Dark']) {
      await press(p, view, 'TopBar/Theme');
      await p.locator('.iaDropdownCommon_option, .ia_dropdown__option, [class*="dropdown"][class*="option"]').getByText(label, { exact: true }).first().click();
      await until(`theme ${label}`, async () => await sheet(p) === THEMES[label]);
    }
  });
}
test('theme buttons on Setup, followed by the 3D page', async b => {
  const p = await open(b, '/setup');
  for (const [name, id] of [['Themes/ThemeDark', 'dark'], ['Themes/ThemeDarkWarm', 'dark-warm'], ['Themes/ThemeDarkCool', 'dark-cool'],
    ['Themes2/ThemeLightCool', 'light-cool'], ['Themes2/ThemeLightWarm', 'light-warm'], ['Themes2/ThemeLight', 'light']]) {
    await press(p, 'Setup', 'Body/Side/Speed/Body/' + name);
    await until(`theme ${id}`, async () => await sheet(p) === id);
  }
  await press(p, 'Setup', 'TopBar/Nav/NavCell3d');
  await until('the 3D page in the light theme', async () => (await p.locator('iframe').getAttribute('src') || '').includes('theme=light'));
});

test('mimic cells, zone names and the alarm bar open their pages', async b => {
  const p = await open(b, '/overview');
  const links = [1, 2, 3, 4].map(z => [`Body/Diagram/MimicPanel/Body/Mimic/CellZ${z}`, '/manual'])
    .concat([['Body/Diagram/MimicPanel/Body/Mimic/Z5', '/alarms'], ['AlarmBar/Go', '/alarms']], [1, 2, 3, 4, 5, 6, 7, 8].map(z => [`Body/Rail/Zones/CardZ${z}/Hdr/N`, '/manual']));
  for (const [i, [name, to]] of links.entries()) {
    const c = comp(p, 'Overview', name);
    if (i % 2) { await c.focus(); await p.keyboard.press('Enter'); } else await c.click({ position: { x: 6, y: 6 } });
    await at(p, to);
    await p.goBack(); await at(p, '/overview'); await comp(p, 'Overview', 'TopBar/Nav').waitFor();
  }
});

test('THIS USER MAY opens the permission list, and closes', async b => {
  const p = await open(b, '/manual'); await press(p, 'Manual', 'Footer/Access');
  await p.locator('#popup-manualAccess').waitFor();
  await p.locator('#popup-manualAccess [class*="close"]').first().click(); await p.locator('#popup-manualAccess').waitFor({ state: 'detached' });
});
test('OPEN ALARMS in the Manual footer', async b => {
  const p = await open(b, '/manual'); await press(p, 'Manual', 'Footer/Messages'); await at(p, '/alarms'); });

L.run('nav', tests);
