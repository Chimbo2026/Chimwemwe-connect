const test = require('node:test');
const assert = require('node:assert/strict');
const storage = require('../supabase-storage');

const key = 'sb_secret_' + 'x'.repeat(31);
const path = '2026-12-19_12345678-1234-1234-1234-123456789abc/passport.pdf';
const bytes = Buffer.from('%PDF-1.4 test');

test('rejects unsafe object paths', () => {
  assert.throws(() => storage.objectUrl('../passport.pdf'));
  assert.equal(storage.validLogicalPath('studentUploads/uid/../passport.pdf'), false);
});

test('uploads privately without overwriting and uses the API key header', async () => {
  const original = global.fetch;
  try {
    global.fetch = async (url, options) => {
      assert.match(url, /\/storage\/v1\/object\/student-documents\//);
      assert.equal(options.headers.apikey, key);
      assert.equal(options.headers.Authorization, undefined);
      assert.equal(options.headers['x-upsert'], 'false');
      return new Response('', {status: 200});
    };
    await storage.upload(path, bytes, 'application/pdf', key, 1024);
    await assert.rejects(storage.upload(path, bytes, 'application/pdf', key + key, 1024));
  } finally { global.fetch = original; }
});

test('retries verify existing content before accepting it', async () => {
  const original = global.fetch;
  try {
    global.fetch = async (_url, options) => options.method === 'POST'
      ? new Response('', {status: 409})
      : new Response(bytes, {status: 200});
    await storage.upload(path, bytes, 'application/pdf', key, 1024);
    await assert.rejects(storage.upload(path, Buffer.from('different'), 'application/pdf', key, 1024),
      {code: 'CONTENT_MISMATCH'});
  } finally { global.fetch = original; }
});
