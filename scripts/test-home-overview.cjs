const assert=require('node:assert/strict');
const fs=require('node:fs');
const {renderHomeOverview}=require('./home-overview.cjs');
const source=fs.readFileSync('src/index.html','utf8');
const html=renderHomeOverview(source);
for(const id of ['campus-preview','student-stories-preview','scholarships-costs','application-overview'])
  assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
assert.ok(html.includes('main > section:not(.hero):not(.home-overview)'));
for(const link of ['/offers','/scholarships','/campus-life#campuses','/student-stories','/deadlines','/steps','/checklist'])
  assert.ok(html.includes('href="'+link+'"'));
assert.ok(html.indexOf('id="campus-preview"') < html.indexOf('id="student-stories-preview"'));
assert.ok(html.indexOf('id="student-stories-preview"') < html.indexOf('id="scholarships-costs"'));
assert.match(html,/home-overview\.css\?v=[a-f0-9]{12}/);
const css=fs.readFileSync('src/ui/home-overview.css','utf8');
assert.ok(!/grid-(column|row):span/.test(css));
assert.ok(html.includes('Example annual costs'));
assert.ok(html.includes('Study at a university in <em>China.</em>'));
assert.ok(html.includes('/src/ui/home-stories.js'));
assert.ok(html.includes('id="home-stories"'));
const storyPreview=fs.readFileSync('src/ui/home-stories.js','utf8');
assert.match(storyPreview,/where\('status', '==', 'published'\)/);
assert.match(storyPreview,/story\.consent === true/);
assert.match(storyPreview,/story\.photoConsent === true/);
assert.ok(html.includes('Explore campus life') && html.includes('campus-home-grid'));
assert.ok(!html.includes('Information you can check'));
console.log('Homepage overview and navigation passed');
