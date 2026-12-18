const assert=require('node:assert/strict'), fs=require('node:fs');
const {universities}=require('../src/data/universities.js');
const {programEntries}=require('./programs.cjs');
for(const u of universities){
  const entries=programEntries(u);
  const html=fs.readFileSync('dist/universities/'+u.id+'/index.html','utf8');
  for(const p of entries){assert.ok(html.includes('data-program="'+p.slug+'"'));assert.ok(html.includes('?program='+p.slug+'#program-')); }
}
console.log('Program links and static destinations passed');
