const assert=require('node:assert/strict');
const fs=require('node:fs');
const {renderHomeOverview}=require('./home-overview.cjs');
const source=fs.readFileSync('src/index.html','utf8');
const html=renderHomeOverview(source);
for(const id of ['university-recommendations','scholarships-costs','application-overview'])
  assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
assert.ok(html.includes('main > section:not(.hero):not(.home-overview)'));
for(const link of ['/offers','/scholarships','/campus-life#campuses','/student-stories#our-sources','/deadlines','/steps','/checklist'])
  assert.ok(html.includes('href="'+link+'"'));
assert.ok(html.includes('Example annual costs'));
console.log('Homepage overview and navigation passed');
