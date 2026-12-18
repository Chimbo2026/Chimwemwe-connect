const assert = require('node:assert/strict');
const { universities } = require('../src/data/universities.js');
const { renderIndex } = require('./build.cjs');
assert.equal(new Set(universities.map(u=>u.id)).size, universities.length);
assert.equal(new Set(universities.map(u=>u.key)).size, universities.length);
for (const u of universities) {
  if (u.year1.before) assert.ok(u.year1.before.min <= u.year1.before.max, u.key);
  if (u.year1.after) assert.ok(u.year1.after.min <= u.year1.after.max, u.key);
  assert.ok(u.sourceUrl.startsWith('https://'), u.key);
}
const html = renderIndex();
assert.ok(!html.includes('{{') && !html.includes('<!-- university:'), 'Unresolved template');
console.log('University data and rendered templates passed');
