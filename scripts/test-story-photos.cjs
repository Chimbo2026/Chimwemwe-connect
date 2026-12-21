const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const {validStoryPhoto, prepareStoryPhoto} = await import('../src/ui/story-photo.js');
  assert.equal(validStoryPhoto('data:image/jpeg;base64,YWJj'), true);
  for (const value of ['', 'https://example.com/image.jpg', 'data:image/svg+xml;base64,YWJj', 'data:image/jpeg;base64,'+'A'.repeat(400000)])
    assert.equal(validStoryPhoto(value), false);
  await assert.rejects(prepareStoryPhoto({type:'image/svg+xml',size:100}), /JPG/);
  await assert.rejects(prepareStoryPhoto({type:'image/jpeg',size:11*1024*1024}), /10 MB/);
  const rules = fs.readFileSync('firestore.rules','utf8');
  assert.match(rules,/data.photo.size\(\) <= 400000/);
  assert.match(rules,/data.photo == '' \|\| data.photoConsent == true/);
  const html = fs.readFileSync('dist/index.html','utf8');
  for (const id of ['story-photo-file','story-photo-preview','story-preview-toggle','story-card-preview']) assert.ok(html.includes('id="'+id+'"'));
  console.log('Story photo validation and publication safeguards passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
