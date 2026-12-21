const assert = require('node:assert/strict');
const { estimate } = require('../src/data/family-budget.js');
const { progress } = require('../src/data/application-timeline.js');
const u = { tuition: { min: 100, max: 200 }, dorm: { minAnnual: 20, maxAnnual: 30 } };
assert.deepEqual(estimate(u, true, 10, 25).total, [105, 215]);
assert.deepEqual(estimate(u, false, 0, 500).total, [0, 0]);
assert.equal(estimate({ tuition: u.tuition }, true, 0, 0), null);
assert.equal(estimate(u, true, -1, 0), null);
assert.deepEqual(progress([{ status: 'Received' }], 'Submitted to university').map(x => x.state),
  ['recorded', 'unrecorded', 'current', 'upcoming']);
assert.equal(progress([], 'Documents needed').some(x => x.state === 'current'), false);
assert.equal(progress([], 'Closed').some(x => x.state === 'recorded'), false);
console.log('Profile budget and tracker tests passed');
