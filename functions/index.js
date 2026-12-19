const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');
const { createHmac, createHash, randomUUID } = require('node:crypto');
const { GoogleAuth } = require('google-auth-library');

initializeApp();
const db = getFirestore();
Object.assign(exports, require('./admissions'), require('./student-preferences'));
const rateKey = defineSecret('UPLOAD_RATE_KEY');
const bucketName = 'chimwemwe-connect-e9ac7.firebasestorage.app';
const maxBytes = 15 * 1024 * 1024;
const scannerUrl = 'https://chimwemwe-scanner-xq2lyclkwa-uc.a.run.app';
let scannerClient;
async function antivirus(bytes) {
  const client = await (scannerClient ||= new GoogleAuth().getIdTokenClient(scannerUrl).catch(error => {
    scannerClient = null;
    throw error;
  }));
  const headers = await client.getRequestHeaders();
  const response = await fetch(scannerUrl + '/scan', {
    method: 'POST', headers: { Authorization: headers.get('authorization'), 'Content-Type': 'application/octet-stream' },
    body: bytes, signal: AbortSignal.timeout(110000)
  });
  if (!response.ok) throw new Error('Antivirus unavailable');
  const result = await response.json();
  if (!['clean', 'infected'].includes(result.status)) throw new Error('Invalid antivirus response');
  return result.status;
}

// Preliminary checks only. This is not a substitute for an antivirus engine.
function screenBytes(bytes, name) {
  const ext = name.split('.').pop().toLowerCase();
  const head = bytes.subarray(0, 16);
  if (bytes.includes(Buffer.from('EICAR-STANDARD-ANTIVIRUS-TEST-FILE'))) return 'quarantined';
  if (ext === 'pdf') {
    if (!head.toString('ascii').startsWith('%PDF-')) return 'quarantined';
    if (/\/(JavaScript|JS|Launch|EmbeddedFile|OpenAction|AA)\b/i.test(bytes.toString('latin1'))) return 'quarantined';
    return 'passed';
  }
  if (['jpg', 'jpeg'].includes(ext)) return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff ? 'passed' : 'quarantined';
  if (ext === 'png') return head.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'passed' : 'quarantined';
  if (ext === 'webp') return head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP' ? 'passed' : 'quarantined';
  // Legacy binary Word files require a dedicated scanner and manual review.
  if (ext === 'doc') return 'review';
  if (ext !== 'docx' || bytes.readUInt32LE(0) !== 0x04034b50) return 'quarantined';
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (bytes.readUInt32LE(i) === 0x06054b50 && i + 22 + bytes.readUInt16LE(i + 20) === bytes.length) { end = i; break; }
  }
  if (end < 0) return 'quarantined';
  const count = bytes.readUInt16LE(end + 10);
  let offset = bytes.readUInt32LE(end + 16), total = 0;
  const names = new Set();
  if (!count || count > 1000 || offset >= end) return 'quarantined';
  for (let i = 0; i < count; i++) {
    if (offset + 46 > end || bytes.readUInt32LE(offset) !== 0x02014b50) return 'quarantined';
    const flags = bytes.readUInt16LE(offset + 8), size = bytes.readUInt32LE(offset + 24);
    const length = bytes.readUInt16LE(offset + 28), extra = bytes.readUInt16LE(offset + 30), comment = bytes.readUInt16LE(offset + 32);
    if (offset + 46 + length + extra + comment > end || flags & 1) return 'quarantined';
    const name = bytes.toString('utf8', offset + 46, offset + 46 + length);
    total += size;
    if (total > 100 * 1024 * 1024 || /(^\/|\\|\.\.|vbaProject|\/embeddings\/|\.(exe|dll|js|vbs|bat|cmd|bin)$)/i.test(name)) return 'quarantined';
    names.add(name);
    offset += 46 + length + extra + comment;
  }
  return names.has('[Content_Types].xml') && names.has('word/document.xml') ? 'passed' : 'quarantined';
}

async function screenFile(path) {
  if (typeof path !== 'string' || !/^studentUploads\/[A-Za-z0-9]+\/[a-f0-9-]{36}\/[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,170}\.(pdf|jpe?g|png|webp|docx?)$/i.test(path)) {
    throw new Error('Invalid upload path');
  }
  const file = getStorage().bucket(bucketName).file(path);
  const [metadata] = await file.getMetadata();
  if (metadata.metadata?.scanVersion === '2' && ['passed', 'review', 'quarantined'].includes(metadata.metadata.scanStatus)) {
    return metadata.metadata.scanStatus;
  }
  let status = 'quarantined';
  if (Number(metadata.size) > 0 && Number(metadata.size) <= maxBytes) {
    const [bytes] = await file.download();
    try { status = screenBytes(bytes, path.split('/').pop()); } catch { status = 'quarantined'; }
    if (status !== 'quarantined' && await antivirus(bytes) !== 'clean') status = 'quarantined';
  }
  await file.setMetadata({ metadata: { ...metadata.metadata, firebaseStorageDownloadTokens: null, scanStatus: status, scanVersion: '2' } });
  return status;
}

// The client requests screening after upload. Unscreened files remain unreadable
// through Storage rules, and administrators can screen abandoned uploads later.
exports.screenOwnUpload = onCall({ maxInstances: 5, timeoutSeconds: 60 }, async request => {
  const path = request.data?.path;
  const parts = typeof path === 'string' ? path.split('/') : [];
  if (!request.auth || request.auth.token.firebase?.sign_in_provider !== 'anonymous' ||
      parts.length !== 4 || parts[0] !== 'studentUploads' || parts[1] !== request.auth.uid ||
      !/^[a-f0-9-]{36}$/i.test(parts[2])) throw new HttpsError('permission-denied', 'Invalid upload.');
  const grant = (await db.doc('uploadGrants/' + parts[2]).get()).data();
  if (!grant || grant.ownerUid !== request.auth.uid || !grant.filenames.includes(parts[3]) ||
      grant.expiresAt.toMillis() <= Date.now()) throw new HttpsError('permission-denied', 'Upload grant expired.');
  try { return { status: await screenFile(path) }; }
  catch { throw new HttpsError('failed-precondition', 'Document screening could not be completed.'); }
});

exports.screenDocument = onCall({ maxInstances: 5, timeoutSeconds: 120 }, async request => {
  if (request.auth?.token.admin !== true) throw new HttpsError('permission-denied', 'Administrator access required.');
  try { return { status: await screenFile(request.data?.path) }; }
  catch { throw new HttpsError('failed-precondition', 'Document screening could not be completed.'); }
});

// Return screened bytes through the authenticated callable. Browser access to
// Storage blobs otherwise depends on bucket CORS configuration.
// Supabase is private. Only these server functions receive its secret.
const supabaseKey = defineSecret('SUPABASE_SECRET_KEY');
const supabase = require('./supabase-storage');

exports.downloadScreenedDocument = onCall({ secrets: [supabaseKey], maxInstances: 5, timeoutSeconds: 180, memory: '512MiB' }, async request => {
  if (request.auth?.token.admin !== true) throw new HttpsError('permission-denied', 'Administrator access required.');
  const path = request.data?.path;
  if (!supabase.validLogicalPath(path)) throw new HttpsError('invalid-argument', 'Invalid document path.');
  try {
    const record = (await db.doc('supabaseFiles/' + supabase.pathHash(path)).get()).data();
    if (record) {
      if (record.path !== path || record.status !== 'passed') return { status: record.status || 'review' };
      const bytes = await supabase.download(record.objectPath, supabaseKey.value());
      if (bytes.length < 1 || bytes.length > maxBytes || supabase.digest(bytes) !== record.sha256) throw new Error('Integrity check failed');
      return { status: 'passed', content: bytes.toString('base64') };
    }
    // Existing Firebase uploads remain available through the original screening flow.
    const status = await screenFile(path);
    if (status !== 'passed') return { status };
    const [bytes] = await getStorage().bucket(bucketName).file(path).download();
    if (!bytes.length || bytes.length > maxBytes) throw new Error('Invalid file size');
    return { status, content: bytes.toString('base64') };
  } catch {
    throw new HttpsError('unavailable', 'The file could not be downloaded. Please retry.');
  }
});

exports.submitDocumentFile = onCall({ secrets: [supabaseKey], maxInstances: 5, concurrency: 2, timeoutSeconds: 120, memory: '512MiB' }, async request => {
  const { uploadId, filename, content } = request.data || {};
  if (!request.auth || request.auth.token.firebase?.sign_in_provider !== 'anonymous' ||
      typeof uploadId !== 'string' || !/^[a-f0-9-]{36}$/i.test(uploadId)) {
    throw new HttpsError('permission-denied', 'An upload session is required.');
  }
  const grant = (await db.doc('uploadGrants/' + uploadId).get()).data();
  if (!grant || grant.ownerUid !== request.auth.uid || grant.expiresAt.toMillis() <= Date.now() ||
      !grant.filenames.includes(filename)) throw new HttpsError('permission-denied', 'Upload session expired.');
  if (typeof content !== 'string' || !content.length || content.length > Math.ceil(maxBytes / 3) * 4) {
    throw new HttpsError('invalid-argument', 'File must be between 1 byte and 15 MB.');
  }
  const bytes = Buffer.from(content, 'base64');
  if (!bytes.length || bytes.length > maxBytes || bytes.toString('base64') !== content) {
    throw new HttpsError('invalid-argument', 'Invalid file data.');
  }
  const types = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
    webp: 'image/webp', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  const type = types[filename.split('.').pop().toLowerCase()];
  if (!type) throw new HttpsError('invalid-argument', 'Unsupported file format.');
  let status;
  try { status = screenBytes(bytes, filename); } catch { status = 'quarantined'; }
  if (status === 'quarantined') throw new HttpsError('invalid-argument', 'This file could not be screened. Please export a new PDF or photo.');
  try {
    if (await antivirus(bytes) !== 'clean') throw new HttpsError('invalid-argument', 'This file was flagged by the antivirus scanner.');
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('unavailable', 'Antivirus scanning is temporarily unavailable. Please retry.');
  }
  const path = 'studentUploads/' + request.auth.uid + '/' + uploadId + '/' + filename;
  const sha256 = supabase.digest(bytes);
  // Derive a stable folder date from the grant so retries use the same object.
  const date = new Date(grant.expiresAt.toMillis() - 30 * 60 * 1000).toISOString().slice(0, 10);
  const objectPath = date + '_' + uploadId + '/' + filename;
  try {
    await supabase.upload(objectPath, bytes, type, supabaseKey.value(), maxBytes);
    await db.doc('supabaseFiles/' + supabase.pathHash(path)).set({
      path, objectPath, sha256, status
    });
  } catch (error) {
    if (error.code === 'CONTENT_MISMATCH') throw new HttpsError('already-exists', 'A different file already uses this name.');
    throw new HttpsError('unavailable', 'Supabase storage is temporarily unavailable. Please retry.');
  }
  return { path, status };
});

// Grants limit each upload to the named files and expire after 30 minutes.
exports.requestUploadGrant = onCall({
  secrets: [rateKey], maxInstances: 5, timeoutSeconds: 30
}, async request => {
  if (!request.auth || request.auth.token.firebase?.sign_in_provider !== 'anonymous') {
    throw new HttpsError('unauthenticated', 'An anonymous upload session is required.');
  }
  const filenames = request.data?.filenames;
  if (!Array.isArray(filenames) || filenames.length < 1 || filenames.length > 11 ||
      new Set(filenames).size !== filenames.length ||
      !filenames.every(name => typeof name === 'string' &&
        /^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,170}\.(pdf|jpe?g|png|webp|docx?)$/i.test(name))) {
    throw new HttpsError('invalid-argument', 'Invalid file list.');
  }
  const ip = request.rawRequest.ip;
  if (!ip) throw new HttpsError('unavailable', 'Upload service unavailable.');
  const day = new Date().toISOString().slice(0, 10);
  const hash = createHmac('sha256', rateKey.value()).update(day + ':' + ip).digest('hex');
  const ipCounter = db.doc('uploadRateLimits/' + day + '_' + hash);
  const userHash = createHmac('sha256', rateKey.value()).update(day + ':user:' + request.auth.uid).digest('hex');
  const userCounter = db.doc('uploadRateLimits/' + day + '_user_' + userHash);
  const globalCounter = db.doc('uploadRateLimits/' + day + '_global');
  const uploadId = randomUUID();
  const grant = db.doc('uploadGrants/' + uploadId);
  await db.runTransaction(async transaction => {
    const [ipSnap, globalSnap, userSnap] = await Promise.all([
      transaction.get(ipCounter), transaction.get(globalCounter), transaction.get(userCounter)
    ]);
    const ipCount = ipSnap.data()?.count || 0;
    const globalCount = globalSnap.data()?.count || 0;
    const userCount = userSnap.data()?.count || 0;
    if (userCount >= 30 || ipCount >= 200 || globalCount >= 10000) {
      throw new HttpsError('resource-exhausted', 'Upload limit reached. Please try again after midnight UTC or contact admissions.');
    }
    transaction.set(ipCounter, { count: ipCount + 1, day });
    transaction.set(globalCounter, { count: globalCount + 1, day });
    transaction.set(userCounter, { count: userCount + 1, day });
    transaction.create(grant, {
      ownerUid: request.auth.uid, filenames,
      expiresAt: Timestamp.fromMillis(Date.now() + 30 * 60 * 1000)
    });
  });
  return { uploadId };
});
