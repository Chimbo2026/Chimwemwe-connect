const assert=require('node:assert/strict');
const entries=require('../src/data/announcements.json');
const {selectAnnouncement}=require('./announcements.cjs');
assert.equal(entries.length,1);
for(const e of entries){assert.ok(e.sourceUrl.startsWith('https://'));assert.match(e.verifiedOn,/^\d{4}-\d\d-\d\d$/);assert.ok(e.href.startsWith('/'));}
assert.equal(selectAnnouncement(entries,'2027-01-01'),entries[0]);
assert.equal(selectAnnouncement(entries,'2027-03-01'),null);
assert.equal(selectAnnouncement([...entries,{...entries[0],priority:2}],'2027-01-01').priority,2);
console.log('Announcement windows and priority passed');
