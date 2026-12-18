const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { universities } = require('../src/data/universities.js');
const html = fs.readFileSync('src/index.html', 'utf8');
const data = html.match(/const CAMPUS_PHOTOS = (\[[\s\S]*?\n    \]);/);
assert.ok(data, 'Campus photos are rendered');
const photos = vm.runInNewContext(data[1]);
for (const photo of photos) {
  const university = universities.find(u => u.key === photo.uni);
  assert.ok(university, 'Photo must link to an existing university');
  assert.equal(university.name, photo.uniName);
  assert.ok(['campus','dorms','sports'].includes(photo.category));
  assert.ok(fs.statSync('.' + photo.file).size > 1000);
  assert.ok(photo.artist && photo.license && photo.page);
}
assert.ok(html.includes('Explore Campus Life') && html.includes('lightbox-university'));
assert.ok(html.includes('link.href = universityGalleryUrl(photo.uni)'));
console.log('Campus discovery photos and university links passed');
