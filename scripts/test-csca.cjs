const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const data=require('../src/data/csca.json');
const {renderCsca}=require('./csca.cjs');
const root=path.resolve(__dirname,'../dist');
const page=fs.readFileSync(path.join(root,'csca.html'),'utf8');
const headings=['What CSCA is','Who needs it','When to sit it','What it tests','How to register','Where to sit it','How we help'];
let last=-1;
for(const heading of headings) {const pos=page.indexOf('<h2>'+heading+'</h2>');assert.ok(pos>last,heading);last=pos;}
for(const record of [data.who,data.timing]) {
  assert.match(record.sourceUrl,/^https:\/\/cis\.seu\.edu\.cn\//);
  assert.match(record.verifiedOn,/^\d{4}-\d{2}-\d{2}$/);
  assert.ok(page.includes(record.sourceUrl));
}
assert.doesNotMatch(page,/TODO_OWNER_CSCA_/);
assert.match(page,/Being verified/);
const copy=structuredClone(data);
copy.definition={value:'Unverified test text',sourceUrl:'javascript:alert(1)',verifiedOn:'2026-12-18'};
assert.doesNotMatch(renderCsca(copy),/Unverified test text/);
copy.definition={value:'<test>',sourceUrl:'https://example.invalid/source',verifiedOn:'2026-12-18'};
assert.match(renderCsca(copy),/&lt;test&gt;/);
const offers=fs.readFileSync(path.join(root,'offers/index.html'),'utf8');
const row=offers.match(/<tr data-offer-row data-id="seu"[\s\S]*?<\/tr>/)[0];
const panel=offers.match(/<article class="offer-card" id="offer-seu"[\s\S]*?<\/article>/)[0];
assert.match(row,/href="\/csca.html"/);assert.match(panel,/href="\/csca.html"/);
const university=fs.readFileSync(path.join(root,'universities/southeast/index.html'),'utf8');
assert.match(university,/href="\/csca.html"/);
console.log('CSCA sources, pending states, section order and Southeast links passed');
