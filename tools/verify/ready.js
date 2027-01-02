// Waits the checks share. Each is on something the page says: never a length of time.

// Resolves when fn answers truthy; throws, naming what never came, after ms.
async function until(what, fn, ms = 30000, every = 100) {
  let last;
  for (const end = Date.now() + ms; ;) {
    last = await fn();
    if (last) return last;
    if (Date.now() > end) throw new Error(`${what}: not within ${ms / 1000} s`);
    await new Promise(r => setTimeout(r, every));
  }
}

// The page is ready when the project has rendered and stopped moving: the same
// components at the same places in five looks a tenth of a second apart, with no
// binding still waiting for its first value.
async function settled(page, ms = 40000) {
  let last = '', same = 0;
  await until('the page to settle', async () => {
    const now = await page.evaluate(() => {
      const c = [...document.querySelectorAll('[data-component]')];
      return c.length && !/Trial Expired/i.test(document.body.innerText) ? c.length + ':' + c.reduce((h, e) => {
        const b = e.getBoundingClientRect();
        return (h * 31 + Math.round(b.left * 7 + b.top * 13 + b.width * 17 + b.height * 19)) | 0;
      }, 7) : '';
    }).catch(() => '');
    same = now && now === last ? same + 1 : 0;
    last = now;
    return same >= 5;
  }, ms);
}

async function open(page, url) {
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await settled(page);
}

// Swaps the session's real theme stylesheet and resolves once it has loaded.
async function setTheme(page, theme) {
  await page.evaluate(t => new Promise((done, fail) => {
    const l = document.querySelector('link[href*="/data/perspective/themes/"]');
    if (!l) return fail(new Error('no theme stylesheet on the page'));
    const to = l.href.replace(/themes\/[^/]+\.css/, 'themes/' + t + '.css');
    if (l.href === to) return done();
    l.onload = () => done(); l.onerror = () => fail(new Error('theme ' + t + ' did not load')); l.href = to;
  }), theme);
  await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations !== Infinity)
    .map(a => a.finished.catch(() => {}))));
}

// Without a graphics card one frame of the HD view takes seconds, and the cameras ease
// frame by frame. Where things are does not depend on painting them: with the GPU calls
// off the page runs its own loop at full speed and only the picture stops.
const switchPainting = o => {
  for (const c of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) for (const f of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear']) {
    const p = c && c.prototype; if (!p || !p[f]) continue;
    p.__was = p.__was || {}; p.__was[f] = p.__was[f] || p[f];
    p[f] = o ? p.__was[f] : function () {};
  }
};
const painting = (frame, on) => frame.evaluate(switchPainting, on);
// The same from before a page's first frame, for one that is yet to be opened.
const unpainted = page => page.addInitScript(switchPainting, false);

// Acknowledges everything on the Alarms page the browser is on. True once the page counts nothing unacknowledged.
// The table keeps rows ticked that are acknowledged already, and then shows an Acknowledge button that is greyed
// out: the rows are ticked afresh until the button can be pressed.
async function acknowledgeAll(page, ms = 40000) {
  const none = () => page.getByText('UNACKED 0', { exact: true }).isVisible();
  for (const end = Date.now() + ms; !await none();) {
    if (Date.now() > end) return false;
    const ack = page.getByRole('button', { name: 'Acknowledge', exact: true });
    if (await ack.isVisible() && await ack.isEnabled()) await ack.click({ timeout: 2000 }).catch(() => {});
    else await page.locator('.alarmStatusTable [data-column-id="select"] label').first().click({ timeout: 3000 }).catch(() => {});
    await until('nothing unacknowledged', none, 2000).catch(() => {});
  }
  return true;
}

// Perspective forgets a view 15 s after its page was left, by the view's name: one of the same name that the same session loads by
// address at that very moment is forgotten with it, and no press on it arrives (gate/flakes.md). So no page is loaded then.
function awayFromForgetting(page) {
  if (page.__away) return; page.__away = true;
  const left = {}, go = page.goto.bind(page), at = u => u.replace(/[?#].*/, '').replace(/\/$/, ''); let now = '';
  page.on('framenavigated', f => { if (f === page.mainFrame() && at(f.url()) !== now) { left[now] = Date.now(); now = at(f.url()); } });
  page.goto = async (u, o) => { const ago = Date.now() - (left[at(u)] || 0); if (/perspective\/client/.test(u) && ago > 11000 && ago < 19000) await new Promise(r => setTimeout(r, 19000 - ago)); return go(u, o); };
}

// Every page of a browser that is watched keeps away from that moment.
// Collects every page error and console error of every page this browser opens.
//   const errors = watch(browser);  ...  errors.check()  throws if there were any
// errors.expect(/pattern/) lets one kind through, for a test that causes it on purpose;
// check() starts the list, and what is expected, afresh.
function watch(browser) {
  let seen = [], ok = [];
  const listen = c => {
    if (c.__watched) return;
    c.__watched = true;
    c.pages().forEach(awayFromForgetting); c.on('page', awayFromForgetting);
    c.on('weberror', e => seen.push('page error: ' + e.error().message));
    c.on('console', m => { if (m.type() === 'error') seen.push(`console: ${m.text()} (${m.location().url.replace(/\?.*/, '')})`); });
  };
  const page = browser.newPage.bind(browser), context = browser.newContext.bind(browser);
  browser.newContext = async o => { const c = await context(o); listen(c); return c; };
  browser.newPage = async o => { const p = await page(o); listen(p.context()); return p; };
  return {
    expect: re => ok.push(re),
    check() {
      const bad = seen.filter(t => !ok.some(re => re.test(t)));
      seen = []; ok = [];
      if (bad.length) throw new Error(`${bad.length} error(s) in the browser: ${[...new Set(bad)].slice(0, 3).join(' | ')}`);
    },
  };
}

module.exports = { acknowledgeAll, painting, unpainted, watch, until, settled, open, setTheme };
