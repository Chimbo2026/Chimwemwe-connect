const assert=require('node:assert/strict'),fs=require('node:fs');
const rates=require('../src/data/currency.js');
const {annotate}=require('./currency-html.cjs');
assert.ok(rates.zmwPerCny>0&&rates.zmwPerUsd>0&&/^\d{4}-\d\d-\d\d$/.test(rates.asOf));
const html=annotate('<p>¥18,000–20,000</p><script>const x="¥20";</script>');
assert.ok(html.includes('data-cny="18000,20000"')&&html.includes('const x="¥20"'));
for(const file of ['dist/index.html','dist/pricing.html','dist/universities/southeast/index.html']){
 const page=fs.readFileSync(file,'utf8');
 assert.ok(page.includes('id="site-currency"')&&page.includes('Rates as of '+rates.asOf));
}
console.log('Currency rates, markup and shared controls passed');
