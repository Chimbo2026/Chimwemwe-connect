const assert=require('node:assert/strict'), fs=require('node:fs');
const {universities}=require('../src/data/universities.js');
const {programEntries}=require('./programs.cjs');
for(const u of universities){
  const entries=programEntries(u);
  const html=fs.readFileSync('dist/universities/'+u.id+'/index.html','utf8');
  assert.ok(html.includes('href="/offers#university-cost-cards"'));
  assert.ok(fs.readFileSync('dist/offers/index.html','utf8').includes('id="university-cost-cards"'));
  for(const label of ['Link to program','Parent summary','Share on WhatsApp']) assert.ok(!html.includes(label));
  for(const p of entries){assert.ok(html.includes('data-program="'+p.slug+'"'));assert.ok(html.includes('id="program-'+p.slug+'"')); }
}
console.log('Program cards and back navigation passed');
