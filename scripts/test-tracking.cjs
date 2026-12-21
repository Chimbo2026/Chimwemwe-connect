const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('dist/track.html','utf8');
assert.ok(html.includes('id="reference-form"')&&html.includes('reference-tracking.js'));
assert.ok(html.includes('reference-tracking.js?v=documents-2'));
assert.equal((html.match(/<input /g)||[]).length,1);
const rules=fs.readFileSync('firestore.rules','utf8');
assert.ok(rules.includes('match /tracking/{applicationId}')&&rules.includes('allow get: if true;'));
console.log('Reference-only tracking page and rules passed');
