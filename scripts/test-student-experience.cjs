const assert = require('node:assert/strict');
const fs = require('node:fs');
const timeline = require('../src/data/application-timeline.js');
const { renderTestimonials } = require('./testimonials.cjs');
assert.deepEqual(timeline.events([], 'Received', 123), [{status:'Received', at:123}]);
assert.deepEqual(timeline.events([{status:'In review',at:1}], 'Documents needed', 2),
  [{status:'In review',at:1},{status:'Documents needed',at:2}]);
assert.equal(timeline.events([{status:'Received',at:1}], 'Received', 2).length, 1);
assert.deepEqual(timeline.events([{status:'Unknown'}], 'Unknown', 1), []);
assert.ok(timeline.guidance['Documents needed']);
assert.equal(renderTestimonials([{name:'Unapproved',country:'Zambia',university:'Example',program:'Example',intake:'2027',quote:'Example'}]), '');
const stories = fs.readFileSync('dist/student-stories/index.html','utf8');
const dashboard = fs.readFileSync('dist/student-dashboard/index.html','utf8');
assert.match(stories,/Student stories/);
assert.match(dashboard,/dash-notifications-form/);
assert.match(dashboard,/dash-timeline-events/);
assert.match(fs.readFileSync('dist/index.html','utf8'),/href="\/student-stories"/);
console.log('Student timeline, notification controls and stories passed');
