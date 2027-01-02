// The reply panel of Setup, read as one thing: its message, its eight rows with their lamps and the raw reply. While the
// gateway changes them the panel is out of sight, so a test waits for the message, and then until all of it is there and
// belongs together: two seconds at most. That no mixture is ever drawn is a test of its own, in suite-operator.js.
const L = require('./lib.js');
const TITLES = ['Tag provider', 'Cell tags', 'Robot UDT', 'Machine geometry', 'Alarm definitions', 'Database connection', 'Alarm journal', 'Cell simulation'];
const SETTLE_MS = 2000;
const id = name => 'C.0:' + L.pathOf('Setup', 'Body/Left/Status/Body/' + name);

// Everything in one look: { msg, raw, rows: [{ name, state, led }] }, led being ok, bad, na or blank.
const look = p => p.evaluate(ids => {
  const el = i => document.querySelector(`[data-component-path="${i}"]`), said = i => { const e = el(i); return e ? e.textContent.trim() : ''; };
  const probe = document.body.appendChild(document.createElement('span'));
  const drawn = c => { probe.style.backgroundColor = c; return getComputedStyle(probe).backgroundColor; };
  const led = { [drawn('var(--md-ink-dim, #74808a)')]: 'na', [drawn('var(--md-run, #46d07c)')]: 'ok', [drawn('var(--md-fault, #f0565e)')]: 'bad' }; probe.remove();
  return { shown: !!el(ids.msg) && getComputedStyle(el(ids.msg)).visibility !== 'hidden', msg: said(ids.msg), raw: said(ids.raw), rows: ids.rows.map(r => { const s = el(r.L) && getComputedStyle(el(r.L));
    return { name: said(r.N), state: said(r.S), led: !s || +s.opacity === 0 ? 'blank' : led[s.backgroundColor] || s.backgroundColor }; }) };
}, { msg: id('Msg'), raw: id('RawBox/Raw'), rows: TITLES.map((_, i) => ({ L: id(`R${i}/L`), N: id(`R${i}/N`), S: id(`R${i}/S`) })) });

// What on the panel does not belong to its message, or '' if all of it does.
function mixed({ shown, msg, raw, rows }) {
  if (!shown) return 'it is out of sight';
  const m = /^(\w+) -> (OK|FAILED)(?:([:;]) (.*))?$/.exec(msg); if (!m) return `no answer in "${msg}"`;
  const [, key, verdict, mark, more] = m, start = raw.search(/^\{/m), names = rows.map(r => r.name).join();
  if (start < 0) return verdict === 'FAILED' && !mark && rows.every(r => r.led === 'blank' && !r.name) ? '' : `"${msg}" over the raw reply "${raw.slice(0, 60)}" and the rows ${names}`;
  const errors = raw.slice(0, start).split('\n').filter(Boolean), of = [...raw.slice(start).matchAll(/^ "(\w+)":/gm)].map(k => k[1]).find(k => k !== 'ok');
  if (of !== key) return `"${msg}" over the raw reply to ${of}`;
  if (key !== 'check' && key !== 'setup') {
    if (rows.some(r => TITLES.includes(r.name))) return `"${msg}" over the rows ${names}`;
    // STATUS lists the eight zones, which are neither right nor wrong: grey lamps.
    const lit = key === 'status' && rows.find(r => r.led !== 'na'); return lit ? `"${msg}" over a lamp for ${lit.name} that is ${lit.led}, not na` : '';
  }
  if (names !== TITLES.join()) return `"${msg}" over the rows ${names}`;
  // FAILED names the rows that are not right, or, if all of them are by now, the steps that failed.
  const red = verdict === 'FAILED' ? more.split(', ').filter(n => TITLES.includes(n)) : [], off = mark === ';' && /simulation is OFF/.test(more);
  for (const r of rows) { const want = red.includes(r.name) ? 'bad' : off && r.name === 'Cell simulation' ? 'na' : 'ok'; if (r.led !== want) return `"${msg}" over a lamp for ${r.name} that is ${r.led}, not ${want}`; }
  // The raw reply is cut short: as many rows as it still holds.
  const details = [...raw.slice(start).matchAll(/"detail": ("(?:[^"\\]|\\.)*")/g)].map(d => JSON.parse(d[1]).trim());
  if (!details.length) return `"${msg}" over a raw reply without a row`;
  const i = details.findIndex((d, k) => d !== rows[k].state); if (i >= 0) return `the row ${rows[i].name} says "${rows[i].state}", the raw reply "${details[i]}"`;
  // A row can be red without a step that failed, but no step fails without the message saying FAILED.
  const other = errors.find(e => verdict === 'OK' || red.length && !red.includes(e.split(':')[0])); if (other) return `"${msg}" over the error ${other}`;
  if (verdict === 'FAILED' && !red.length && !errors.length) return `"${msg}" over no red row and no error`;
  return '';
}

// The panel once all of it belongs to one answer.
async function settled(p) {
  for (const end = Date.now() + SETTLE_MS; ;) {
    const a = await look(p), why = mixed(a); if (!why) return a;
    if (Date.now() > end) throw new Error(`the panel shows parts of two answers after ${SETTLE_MS / 1000} s: ${why}`);
    await new Promise(r => setTimeout(r, 25));
  }
}
// The answer whose message fits re, whole.
async function answer(p, re, ms) {
  await L.until(`the panel to say ${re}`, async () => { const { msg } = await look(p); if (!re.test(msg)) throw new Error(`it says "${msg}"`); return true; }, ms);
  const a = await settled(p); if (!re.test(a.msg)) throw new Error(`the panel said ${re}, and then "${a.msg}"`); return a;
}
module.exports = { TITLES, id, look, mixed, settled, answer };
