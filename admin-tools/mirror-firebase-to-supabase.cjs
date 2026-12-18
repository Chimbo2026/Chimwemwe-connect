// One-time, non-destructive copy of screened Firebase files to private Supabase.
// The secret is read from stdin and is never saved.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const project = 'chimwemwe-connect-e9ac7';
const bucket = project + '.firebasestorage.app';
const supabase = 'https://lcflqjgktysimyzbofsd.supabase.co';
const sourceBucket = 'student-documents';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const encodePath = value => value.split('/').map(encodeURIComponent).join('/');

async function main() {
  let key = '';
  if (process.stdin.isTTY) {
    const readline = require('node:readline');
    const { Writable } = require('node:stream');
    process.stderr.write('Supabase secret key (hidden): ');
    const silent = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
    const rl = readline.createInterface({ input: process.stdin, output: silent, terminal: true });
    key = await new Promise(resolve => rl.question('', answer => { rl.close(); resolve(answer); }));
    process.stderr.write('\n');
  } else {
    for await (const chunk of process.stdin) key += chunk.toString();
  }
  key = key.trim();
  let valid = key.startsWith('sb_secret_');
  if (!valid) {
    try { valid = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role === 'service_role'; } catch {}
  }
  if (!valid) throw new Error('A Supabase secret or service-role key is required.');
  const supaHeaders = { apikey: key, ...(!key.startsWith('sb_secret_') ? { Authorization: 'Bearer ' + key } : {}) };
  const check = await fetch(supabase + '/storage/v1/bucket/' + sourceBucket, { headers: supaHeaders });
  if (!check.ok) throw new Error('Cannot verify Supabase bucket privacy (HTTP ' + check.status + ').');
  const info = await check.json();
  if (info.public !== false) throw new Error('The Supabase bucket is not confirmed private. No files were copied.');

  const base = '/Users/chimbo/.npm/_npx/ba4f1959e38407b5/node_modules/firebase-tools/lib/auth.js';
  const auth = require(process.env.FIREBASE_TOOLS_AUTH_MODULE || base);
  const config = JSON.parse(fs.readFileSync(require('node:os').homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
  const googleHeaders = async () => {
    const token = await auth.getAccessToken(config.tokens.refresh_token, []);
    return { Authorization: 'Bearer ' + token.access_token };
  };
  let pageToken = '', copied = 0, existing = 0, legacy = 0, held = 0, failed = 0;
  do {
    const url = new URL('https://storage.googleapis.com/storage/v1/b/' + bucket + '/o');
    url.searchParams.set('prefix', 'studentUploads/');
    url.searchParams.set('projection', 'full');
    url.searchParams.set('maxResults', '1000');
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const page = await fetch(url, { headers: await googleHeaders() });
    if (!page.ok) throw new Error('Firebase inventory failed (HTTP ' + page.status + ').');
    const listing = await page.json();
    pageToken = listing.nextPageToken || '';
    for (const item of listing.items || []) {
      if (/^studentUploads\/legacy[0-9a-f]{24}\//.test(item.name)) { legacy++; continue; }
      if (item.metadata?.scanStatus !== 'passed' || item.metadata?.scanVersion !== '2') { held++; continue; }
      if (Number(item.size) > 15 * 1024 * 1024) { held++; continue; }
      try {
        const googleUrl = 'https://storage.googleapis.com/storage/v1/b/' + bucket + '/o/' + encodeURIComponent(item.name) + '?alt=media';
        const response = await fetch(googleUrl, { headers: await googleHeaders() });
        if (!response.ok) throw new Error('Firebase read failed.');
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length > 15 * 1024 * 1024 || (item.metadata.sha256 && hash(bytes) !== item.metadata.sha256)) {
          throw new Error('Firebase checksum or size mismatch.');
        }
        const dest = 'firebase-mirror/' + item.name.slice('studentUploads/'.length);
        const objectUrl = supabase + '/storage/v1/object/' + sourceBucket + '/' + encodePath(dest);
        const upload = await fetch(objectUrl, { method: 'POST', headers: {
          ...supaHeaders, 'Content-Type': item.contentType || 'application/octet-stream', 'x-upsert': 'false'
        }, body: bytes });
        // A previous copy may already exist. Never overwrite it.
        const verify = await fetch(objectUrl, { headers: supaHeaders });
        if (!verify.ok) throw new Error('Supabase copy could not be verified (HTTP ' + upload.status + ').');
        const received = Buffer.from(await verify.arrayBuffer());
        if (hash(received) !== hash(bytes)) throw new Error('Existing Supabase file has a different checksum.');
        if (upload.ok) copied++; else existing++;
      } catch { failed++; }
    }
  } while (pageToken);
  console.log('Copied and verified:', copied, '| Already present:', existing,
    '| Original legacy files skipped:', legacy, '| Held for screening:', held, '| Failed:', failed);
  console.log('Firebase originals were preserved. Copies are under firebase-mirror in Supabase.');
  if (failed) process.exitCode = 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
