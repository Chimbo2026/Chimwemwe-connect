const assert=require('node:assert/strict'), fs=require('node:fs');
const {universities}=require('../src/data/universities.js');
for(const u of universities) {
  assert.ok(!u.sourceUrl);
  assert.ok(!(u.links||[]).some(x=>/^https?:/.test(x)));
}
assert.match(fs.readFileSync('firestore.rules','utf8'),/match \/universityResearch\/\{id\}\s*\{\s*allow read: if isAdmin\(\);\s*allow write: if false;/);
assert.match(fs.readFileSync('connect.js','utf8'),/getDocs\(collection\(db, 'universityResearch'\)\)/);
assert.match(fs.readFileSync('dist/index.html','utf8'),/campus-home-grid/);
console.log('Campus layout and restricted research checks passed');
