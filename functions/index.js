const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
const { createHmac, randomUUID } = require('node:crypto');

initializeApp();
const db = getFirestore();
const rateKey = defineSecret('UPLOAD_RATE_KEY');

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
  const globalCounter = db.doc('uploadRateLimits/' + day + '_global');
  const uploadId = randomUUID();
  const grant = db.doc('uploadGrants/' + uploadId);
  await db.runTransaction(async transaction => {
    const [ipSnap, globalSnap] = await Promise.all([
      transaction.get(ipCounter), transaction.get(globalCounter)
    ]);
    const ipCount = ipSnap.data()?.count || 0;
    const globalCount = globalSnap.data()?.count || 0;
    if (ipCount >= 5 || globalCount >= 100) {
      throw new HttpsError('resource-exhausted', 'Daily upload limit reached. Please contact admissions.');
    }
    transaction.set(ipCounter, { count: ipCount + 1, day });
    transaction.set(globalCounter, { count: globalCount + 1, day });
    transaction.create(grant, {
      ownerUid: request.auth.uid, filenames,
      expiresAt: Timestamp.fromMillis(Date.now() + 30 * 60 * 1000)
    });
  });
  return { uploadId };
});
