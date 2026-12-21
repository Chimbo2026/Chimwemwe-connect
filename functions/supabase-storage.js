'use strict';
const { createHash } = require('node:crypto');
const base = 'https://lcflqjgktysimyzbofsd.supabase.co/storage/v1/object/';
const bucket = 'student-documents';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const pathHash = path => digest(Buffer.from(path, 'utf8'));
function validLogicalPath(path) {
  return typeof path === 'string' && /^studentUploads\/[A-Za-z0-9]+\/[a-f0-9-]{36}\/[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,170}\.(pdf|jpe?g|png|webp|docx?)$/i.test(path);
}
function objectUrl(path, authenticated = false) {
  if (!/^\d{4}-\d{2}-\d{2}_[a-f0-9-]{36}\/[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,170}\.(pdf|jpe?g|png|webp|docx?)$/i.test(path)) throw new Error('Invalid object path');
  return base + (authenticated ? 'authenticated/' : '') + bucket + '/' + path.split('/').map(encodeURIComponent).join('/');
}
function headers(key) {
  if (typeof key !== 'string') throw new Error('Missing Supabase key');
  if (/^sb_secret_[A-Za-z0-9_-]{20,100}$/.test(key) && key.indexOf('sb_secret_', 1) < 0) return { apikey: key };
  if (key.split('.').length === 3) return { apikey: key, Authorization: 'Bearer ' + key };
  throw new Error('Invalid Supabase server key');
}
async function download(path, key, maxBytes = 15 * 1024 * 1024) {
  const response = await fetch(objectUrl(path, true), { headers: headers(key), redirect: 'error', signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error('Storage download failed');
  if (Number(response.headers.get('content-length')) > maxBytes) throw new Error('File too large');
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > maxBytes) throw new Error('File too large');
    chunks.push(Buffer.from(chunk));
  }
  if (!size) throw new Error('Empty file');
  return Buffer.concat(chunks);
}
async function upload(path, bytes, type, key, maxBytes) {
  const response = await fetch(objectUrl(path), {
    method: 'POST', headers: { ...headers(key), 'Content-Type': type, 'x-upsert': 'false' },
    body: bytes, redirect: 'error', signal: AbortSignal.timeout(60000)
  });
  if (response.ok) return;
  // A retry may follow a successful write whose response was lost.
  if (response.status === 400 || response.status === 409) {
    const existing = await download(path, key, maxBytes);
    if (digest(existing) === digest(bytes)) return;
    const error = new Error('Existing file differs');
    error.code = 'CONTENT_MISMATCH';
    throw error;
  }
  throw new Error('Storage upload failed');
}
module.exports = { digest, pathHash, validLogicalPath, objectUrl, upload, download };
