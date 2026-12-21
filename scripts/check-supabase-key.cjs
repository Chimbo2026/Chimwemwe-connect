'use strict';
let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', async () => {
  const key = input.trim();
  try {
    const isSecret = /^sb_secret_[A-Za-z0-9_-]{20,100}$/.test(key) && key.indexOf('sb_secret_', 1) < 0;
    if (!isSecret) {
      const parts = key.split('.');
      if (parts.length !== 3) throw new Error('Use a Supabase secret or service_role key.');
      let claims;
      try { claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString()); }
      catch { throw new Error('The key is not a valid JWT.'); }
      if (claims.role !== 'service_role') throw new Error('Use the service_role key, not the anon key.');
    }
    const response = await fetch('https://lcflqjgktysimyzbofsd.supabase.co/storage/v1/bucket/student-documents', {
      headers: { apikey: key, ...(!isSecret ? { Authorization: 'Bearer ' + key } : {}) },
      redirect: 'error', signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error('Supabase rejected the key or bucket (HTTP ' + response.status + ').');
    const bucket = await response.json();
    if (bucket.public !== false) throw new Error('The student-documents bucket must be private.');
    console.log('Private Supabase bucket connection verified.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
});
