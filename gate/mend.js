// Put a gateway right without setup.fix, for the break that takes setup.fix away: each row's
// own function is called instead, so that the next test starts from a sound gateway.
const L = require('../tools/test/lib.js');
(async () => {
  for (const f of ['_providerFix', 'rebuildTags', '_databaseFix', '_journalFix', '_simFix']) await L.call('setup.' + f);
  await L.until('every row green', async () => (await L.json('admin?cmd=check')).check.ok, 60000, 500);
})().catch(e => { console.error('mend: ' + e.message); process.exit(1); });
