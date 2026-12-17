// Run with a short-lived Google OAuth access token in GOOGLE_ACCESS_TOKEN.
// Requires Cloud Build, Artifact Registry, Cloud Run and Storage permissions.
const { execFileSync } = require('node:child_process');
const { readFileSync, mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const project = 'chimwemwe-connect-e9ac7', region = 'us-central1';
const token = process.env.GOOGLE_ACCESS_TOKEN;
if (!token) throw new Error('GOOGLE_ACCESS_TOKEN is required');
const registry = 'https://artifactregistry.googleapis.com/v1/projects/' + project + '/locations/' + region + '/repositories';
const run = 'https://run.googleapis.com/v2/projects/' + project + '/locations/' + region + '/services';
const image = region + '-docker.pkg.dev/' + project + '/chimwemwe-security/scanner:clamav-v1';
const bucket = project + '.firebasestorage.app';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(url, method = 'GET', body, type = 'application/json') {
  const response = await fetch(url, { method, headers: { Authorization: 'Bearer ' + token,
    ...(body ? { 'Content-Type': type } : {}) }, ...(body ? { body: Buffer.isBuffer(body) ? body : JSON.stringify(body) } : {}) });
  const result = await response.json();
  if (!response.ok) { const err = new Error(JSON.stringify(result.error || result)); err.code = response.status; throw err; }
  return result;
}
async function operation(base, op) {
  for (let i = 0; !op.done && i < 180; i++) {
    await sleep(5000);
    op = await api(base + '/' + op.name);
  }
  if (!op.done || op.error) throw new Error(JSON.stringify(op.error || 'Operation timed out'));
  return op.response;
}
async function main() {
  try { await api(registry + '/chimwemwe-security'); }
  catch (e) {
    if (e.code !== 404) throw e;
    await operation('https://artifactregistry.googleapis.com/v1', await api(registry + '?repositoryId=chimwemwe-security', 'POST',
      { format: 'DOCKER', description: 'Private admissions document scanner' }));
  }
  const temp = mkdtempSync(join(tmpdir(), 'chimwemwe-build-'));
  try {
    const zip = join(temp, 'scanner.zip');
    execFileSync('zip', ['-q', zip, 'Dockerfile', 'clamd.conf', 'server.py'], { cwd: resolve(__dirname, '../scanner') });
    const object = 'scanner-builds/clamav-v1-' + Date.now() + '.zip';
    await api('https://storage.googleapis.com/upload/storage/v1/b/' + bucket + '/o?uploadType=media&name=' + encodeURIComponent(object),
      'POST', readFileSync(zip), 'application/zip');
    const builds = 'https://cloudbuild.googleapis.com/v1/projects/' + project + '/locations/' + region + '/builds';
    let build = await api(builds, 'POST', { source: { storageSource: { bucket, object } },
      steps: [{ name: 'gcr.io/cloud-builders/docker', args: ['build', '-t', image, '.'] }],
      images: [image], timeout: '1800s' });
    const buildId = build.metadata?.build?.id;
    if (!buildId) throw new Error('Build ID unavailable: ' + JSON.stringify(build));
    console.log('Build started', buildId);
    let status;
    for (let i = 0; i < 360; i++) {
      status = await api(builds + '/' + buildId);
      if (!['QUEUED', 'WORKING', 'PENDING'].includes(status.status)) break;
      await sleep(5000);
    }
    if (status.status !== 'SUCCESS') throw new Error('Build ' + status.status + ': ' + (status.logUrl || ''));
    console.log('Image built');
    const body = { template: { scaling: { minInstanceCount: 0, maxInstanceCount: 3 },
      maxInstanceRequestConcurrency: 1, timeout: '120s',
      containers: [{ image, ports: [{ containerPort: 8080 }], resources: { limits: { cpu: '2', memory: '4Gi' } } }] } };
    let op;
    try {
      await api(run + '/chimwemwe-scanner');
      op = await api(run + '/chimwemwe-scanner', 'PATCH', body);
    } catch (e) {
      if (e.code !== 404) throw e;
      op = await api(run + '?serviceId=chimwemwe-scanner', 'POST', body);
    }
    const service = await operation('https://run.googleapis.com/v2', op);
    const policy = await api(run + '/chimwemwe-scanner:getIamPolicy');
    const member = 'serviceAccount:639654311859-compute@developer.gserviceaccount.com';
    policy.bindings ||= [];
    let binding = policy.bindings.find(b => b.role === 'roles/run.invoker' && !b.condition);
    if (!binding) { binding = { role: 'roles/run.invoker', members: [] }; policy.bindings.push(binding); }
    if (!binding.members.includes(member)) binding.members.push(member);
    await api(run + '/chimwemwe-scanner:setIamPolicy', 'POST', { policy });
    console.log('Private scanner URL', service.uri);
  } finally { rmSync(temp, { recursive: true, force: true }); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
