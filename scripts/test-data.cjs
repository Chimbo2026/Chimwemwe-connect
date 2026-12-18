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
const fs=require('node:fs'),path=require('node:path');
if(process.env.TEST_BUILT_ROUTES) {
  const root=path.resolve(__dirname,'../dist');
  for(const route of ['majors','offers','deadlines','checklist','living-costs','visa','payments','faq',...universities.map(u=>'universities/'+u.id)]) {
    const page=fs.readFileSync(path.join(root,route,'index.html'),'utf8');
    assert.ok(page.includes('rel="canonical"') && page.includes('og:title') && page.includes('twitter:description'),route);
    if(route.startsWith('universities/')) assert.ok(page.includes('Tuition and accommodation') && page.includes('<table>'),route);
  }
  assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('/universities/hangzhou-dianzi'));
}
