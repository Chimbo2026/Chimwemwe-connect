const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const config=require('../src/data/pricing.json');
const {renderPricing}=require('./pricing.cjs');
// Synthetic values exercise rendering only and never enter the site configuration.
const meta={sourceUrl:'https://example.invalid/terms',verifiedOn:'2026-01-01'};
const field=value=>({value,...meta});
const base=structuredClone(config);
let html=renderPricing(base);
assert.match(html,/Pricing on request/);
assert.doesNotMatch(html,/TODO_OWNER_/);
assert.doesNotMatch(html,/href="https:\/\/wa.me/);
assert.match(renderPricing(base,{whatsapp:'12345678901'}),/href="https:\/\/wa.me\/12345678901"/);
assert.doesNotMatch(renderPricing(base,{whatsapp:'TODO_OWNER_NUMBER'}),/href="https:\/\/wa.me/);
base.model='flat';base.modelSource=meta;
base.flat.amountCny=field(123);base.flat.includes=field(['<test service>']);
html=renderPricing(base);
assert.match(html,/Flat fee · ¥123/);assert.match(html,/&lt;test service&gt;/);
base.flat.amountCny={value:999,sourceUrl:'javascript:alert(1)',verifiedOn:meta.verifiedOn};
assert.doesNotMatch(renderPricing(base),/¥999/);
base.model='tiered';base.tiered.tiers=field([{label:'Test tier',priceRange:'Test range',includes:['Test item']}]);
assert.match(renderPricing(base),/Test tier/);
base.tiered.tiers={value:[]};
assert.doesNotMatch(renderPricing(base),/Coverage is listed/);
base.model='onAdmission';base.onAdmission.freeUntil=field('Test period');
base.onAdmission.feeCny=field(456);
html=renderPricing(base);assert.match(html,/Fee on admission · ¥456/);
const page=fs.readFileSync(path.join(__dirname,'../dist/pricing.html'),'utf8');
const headings=['What we do','What you pay and when','What is included','What is not included','University payments'];
let previous=-1;
for(const heading of headings) {const pos=page.indexOf('<h2>'+heading+'</h2>');assert.ok(pos>previous,heading);previous=pos;}
assert.doesNotMatch(page,/refund/i);assert.match(page,/Pricing on request/);assert.doesNotMatch(page,/TODO_OWNER_/);
for (const file of ['payments/index.html','parents/index.html']) {
  const html=fs.readFileSync(path.join(__dirname,'../dist',file),'utf8');
  assert.doesNotMatch(html,/refund/i,file);
  assert.match(html,/verified payment channels/i,file);
}
console.log('Pricing models, source validation and static page passed');
