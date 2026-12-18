const assert=require('node:assert/strict'),fs=require('node:fs');
const {renderCity,verified}=require('./cities.cjs');
for(const city of ['hangzhou','nanjing']){
 const html=fs.readFileSync('dist/cities/'+city+'.html','utf8');
 for(const heading of ['Universities we cover','Monthly living budget','Accommodation types','Climate month by month','Getting there','What students do','Visit before enrolling'])assert.ok(html.includes(heading));
 assert.ok(html.includes('Being verified')&&!html.includes('TODO_OWNER_'));
 assert.ok(renderCity(city).includes('/universities/'));
}
assert.equal(!!verified({value:'TODO_OWNER_TEST'}),false);
console.log('City pages, university links and pending fields passed');
