const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const galleries = require('../src/data/campus-gallery.json');
const { universities } = require('../src/data/universities.js');
const { renderGallery } = require('./campus-gallery.cjs');
for (const u of universities) {
  const photos = galleries[u.key];
  assert.ok(photos?.length >= 2, u.key + ' needs at least two photos');
  for (const photo of photos) {
    assert.ok(photo.src.startsWith('/assets/campuses/' + u.key + '/'));
    assert.ok(fs.statSync(path.join(__dirname, '..', photo.src.slice(1))).size > 1000);
    assert.ok(photo.source.startsWith('https://commons.wikimedia.org/wiki/File:'));
    assert.ok(photo.creator && photo.license && photo.licenseUrl.startsWith('https://'));
  }
  const html = renderGallery(u);
  assert.equal((html.match(/id="gallery-title"/g) || []).length, 1);
  assert.ok(html.indexOf('gallery-heading') < html.indexOf('gallery-grid'));
  assert.ok(html.indexOf('gallery-grid') < html.indexOf('gallery-lower'));
  assert.ok(html.includes('gallery-cta') && !html.includes('gallery-cta-card'));
  assert.ok(html.includes('Photo credits and licenses') && html.includes('Campus photo viewer'));
  assert.equal((html.match(/data-gallery-thumb=/g) || []).length, photos.length);
  const builtPath = path.join(__dirname, '..', 'dist', 'universities', u.id, 'index.html');
  if (fs.existsSync(builtPath)) {
    const built = fs.readFileSync(builtPath, 'utf8');
    assert.ok(built.includes('/src/ui/campus-gallery.js') && built.includes('/src/ui/campus-gallery.css'));
  }
}
console.log('Campus galleries and attribution passed');
