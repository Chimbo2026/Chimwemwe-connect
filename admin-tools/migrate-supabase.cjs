// Copy legacy files without deleting anything in Supabase.
// Run from the repository root with Node 22+ and an authenticated Firebase CLI.
// Default is inventory only. Pass --execute to copy into the production project.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { Writable } = require('node:stream');
const { createHash } = require('node:crypto');

const project = 'chimwemwe-connect-e9ac7';
const source = 'https://lcflqjgktysimyzbofsd.supabase.co';
const bucket = 'student-documents';
const targetBucket = project + '.firebasestorage.app';
const execute = process.argv.includes('--execute');
const hash = data => createHash('sha256').update(data).digest('hex');
const encodePath = value => value.split('/').map(encodeURIComponent).join('/');
const supported = /\.(pdf|jpe?g|png|webp|docx?)$/i;

async function askForKey() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (process.argv.includes('--key-stdin')) {
    let key = '';
    for await (const chunk of process.stdin) key += chunk.toString();
    return key.trim();
  }
  if (!process.stdin.isTTY) throw new Error('Run in an interactive terminal or set SUPABASE_SERVICE_ROLE_KEY securely.');
  process.stderr.write('Enter Supabase service_role key (hidden), then press Enter: ');
  const silent = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
  const rl = readline.createInterface({ input: process.stdin, output: silent, terminal: true });
  return new Promise(resolve => rl.question('', answer => {
    rl.close();
    process.stderr.write('\n');
    resolve(answer.trim());
  }));
}

function validateKey(key) {
  if (key.startsWith('sb_secret_')) return;
  try {
    const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString());
    if (payload.role === 'service_role') return;
  } catch {}
  throw new Error('A Supabase service_role or secret key is required. The public anon key cannot inventory private files.');
}

function firebaseAccess() {
  const config = path.join(os.homedir(), '.config/configstore/firebase-tools.json');
  const cache = path.join(os.homedir(), '.npm/_npx');
  const candidates = [
    process.env.FIREBASE_TOOLS_AUTH_MODULE,
    '/opt/homebrew/lib/node_modules/firebase-tools/lib/auth.js',
    '/usr/local/lib/node_modules/firebase-tools/lib/auth.js',
    ...(fs.existsSync(cache) ? fs.readdirSync(cache).map(name =>
      path.join(cache, name, 'node_modules/firebase-tools/lib/auth.js')) : [])
  ].filter(Boolean);
  const modulePath = candidates.find(candidate => fs.existsSync(candidate));
  if (!modulePath || !fs.existsSync(config)) {
    throw new Error('An authenticated Firebase CLI installation is required. Run firebase login first.');
  }
  const auth = require(modulePath);
  return async () => {
    const tokens = JSON.parse(fs.readFileSync(config, 'utf8')).tokens;
    if (!tokens?.refresh_token) throw new Error('Run firebase login first.');
    const result = await auth.getAccessToken(tokens.refresh_token, []);
    return result.access_token;
  };
}

async function checked(response, action) {
  if (!response.ok) throw new Error(action + ' failed (HTTP ' + response.status + ').');
  return response;
}

async function listObjects(headers, prefix = '') {
  const objects = [];
  for (let offset = 0; ; offset += 100) {
    const response = await checked(await fetch(source + '/storage/v1/object/list/' + bucket, {
      method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix, limit: 100, offset, sortBy: { column: 'name', order: 'asc' } })
    }), 'Supabase listing');
    const page = await response.json();
    if (!Array.isArray(page)) throw new Error('Unexpected Supabase listing.');
    for (const item of page) {
      const full = prefix ? prefix + '/' + item.name : item.name;
      if (item.id) objects.push({ ...item, full });
      else objects.push(...await listObjects(headers, full));
    }
    if (page.length < 100) return objects;
  }
}

function destination(original) {
  const id = hash(original);
  const folder = original.includes('/') ? original.split('/')[0] : 'root';
  const uid = 'legacy' + hash(folder).slice(0, 24);
  const uuid = id.slice(0, 8) + '-' + id.slice(8, 12) + '-' + id.slice(12, 16) + '-' +
    id.slice(16, 20) + '-' + id.slice(20, 32);
  const ext = original.match(supported)?.[0].toLowerCase();
  if (!ext) return { id, folder, uuid, supported: false, path: 'legacyQuarantine/' + id + '/original' };
  const stem = path.posix.basename(original).slice(0, -ext.length).replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 120) || 'file';
  return { id, folder, uuid, uid, supported: true,
    path: 'studentUploads/' + uid + '/' + uuid + '/' + stem + '_' + id.slice(0, 12) + ext };
}

function firestoreFields(values) {
  return Object.fromEntries(Object.entries(values).map(([name, value]) => {
    if (value instanceof Date) return [name, { timestampValue: value.toISOString() }];
    if (typeof value === 'boolean') return [name, { booleanValue: value }];
    if (Array.isArray(value)) return [name, { arrayValue: { values: value.map(v => ({ stringValue: v })) } }];
    return [name, { stringValue: String(value) }];
  }));
}

async function main() {
  const key = await askForKey();
  validateKey(key);
  const sourceHeaders = { apikey: key, ...(!key.startsWith('sb_secret_') ? { Authorization: 'Bearer ' + key } : {}) };
  const objects = await listObjects(sourceHeaders);
  const supportedCount = objects.filter(item => destination(item.full).supported).length;
  console.log('Legacy files found:', objects.length, '| Supported formats:', supportedCount,
    '| Other formats:', objects.length - supportedCount);
  if (!execute) {
    console.log('Inventory only. Run again with --execute to copy files. No files were changed.');
    return;
  }
  const access = firebaseAccess();
  let copied = 0, failed = 0;
  for (const object of objects) {
    try {
      const dest = destination(object.full);
      const response = await checked(await fetch(source + '/storage/v1/object/' + bucket + '/' + encodePath(object.full),
        { headers: sourceHeaders }), 'Supabase download');
      const size = Number(response.headers.get('content-length') || 0);
      if (size > 100 * 1024 * 1024) throw new Error('File exceeds the 100 MB migration limit.');
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > 100 * 1024 * 1024) throw new Error('File exceeds the 100 MB migration limit.');
      const sha256 = hash(bytes);
      const token = await access();
      const auth = { Authorization: 'Bearer ' + token };
      const objectUrl = 'https://storage.googleapis.com/storage/v1/b/' + targetBucket + '/o/' + encodeURIComponent(dest.path);
      const boundary = 'chimwemwe_' + dest.id;
      const metadata = { name: dest.path, contentType: 'application/octet-stream',
        metadata: { scanStatus: 'review', scanVersion: '1', sha256 } };
      const multipart = Buffer.concat([
        Buffer.from('--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
          JSON.stringify(metadata) + '\r\n--' + boundary + '\r\nContent-Type: application/octet-stream\r\n\r\n'),
        bytes, Buffer.from('\r\n--' + boundary + '--\r\n')
      ]);
      const upload = await fetch('https://storage.googleapis.com/upload/storage/v1/b/' + targetBucket +
        '/o?uploadType=multipart&ifGenerationMatch=0', {
        method: 'POST', headers: { ...auth, 'Content-Type': 'multipart/related; boundary=' + boundary }, body: multipart
      });
      if (upload.status === 412) {
        const existing = await (await checked(await fetch(objectUrl, { headers: auth }), 'Firebase verification')).json();
        if (existing.metadata?.sha256 !== sha256) throw new Error('Existing object checksum differs.');
      } else await checked(upload, 'Firebase upload');
      // Verify the actual stored bytes before creating an admin-visible record.
      const stored = await (await checked(await fetch(objectUrl, { headers: auth }), 'Firebase verification')).json();
      if (stored.metadata?.sha256 !== sha256) throw new Error('Checksum verification failed.');
      const download = await checked(await fetch(objectUrl + '?alt=media', { headers: auth }), 'Firebase download verification');
      const digest = createHash('sha256');
      for await (const chunk of download.body) digest.update(chunk);
      if (digest.digest('hex') !== sha256) throw new Error('Stored file checksum differs.');
      const root = 'projects/' + project + '/databases/(default)/documents/';
      const date = new Date(object.created_at || Date.now());
      const createdAt = Number.isNaN(date.getTime()) ? new Date() : date;
      const writes = [{
        update: { name: root + 'legacyMigrations/' + dest.id,
          fields: firestoreFields({ sourcePath: object.full, destination: dest.path, sha256, createdAt }) },
        currentDocument: { exists: false }
      }];
      if (dest.supported) writes.push({
        update: { name: root + 'uploads/' + dest.uuid, fields: firestoreFields({
          ownerUid: dest.uid, legacyImport: true, studentName: ('Legacy folder ' + dest.folder).slice(0, 120),
          contact: '', target: '', applicationRef: '', paths: [dest.path], createdAt
        }) }, currentDocument: { exists: false }
      });
      const commit = await fetch('https://firestore.googleapis.com/v1/projects/' + project +
        '/databases/(default)/documents:commit', {
        method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ writes })
      });
      if (!commit.ok) {
        const manifest = await fetch('https://firestore.googleapis.com/v1/' + root + 'legacyMigrations/' + dest.id, { headers: auth });
        if (!manifest.ok || (await manifest.json()).fields?.sha256?.stringValue !== sha256) {
          throw new Error('Could not create the migration record.');
        }
      }
      copied++;
    } catch (error) {
      failed++;
      console.error('File', copied + failed, 'could not be copied:', error.message);
    }
  }
  console.log('Copied and verified:', copied, '| Failed:', failed);
  console.log('Originals remain in Supabase. Supported files appear in the admissions dashboard for scanning.');
  console.log('Other formats are held privately in Firebase Storage under legacyQuarantine.');
  if (failed) process.exitCode = 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
