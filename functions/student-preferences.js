const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
const { createHmac } = require('node:crypto');
const rateKey = defineSecret('UPLOAD_RATE_KEY');

exports.setStudentNotifications = onCall({ secrets: [rateKey], maxInstances: 5 }, async request => {
  const { reference, email, enabled } = request.data || {};
  if (typeof reference !== 'string' || !/^[A-Za-z0-9]{20}$/.test(reference) ||
      typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof enabled !== 'boolean') throw new HttpsError('invalid-argument', 'Check the reference and email.');
  const db = getFirestore();
  const ip = request.rawRequest.ip || 'unknown';
  const bucket = Math.floor(Date.now() / 3600000);
  const hash = createHmac('sha256', rateKey.value()).update(ip + ':' + bucket).digest('hex');
  const limit = db.doc('studentPreferenceLimits/' + hash);
  await db.runTransaction(async tx => {
    const count = (await tx.get(limit)).data()?.count || 0;
    if (count >= 20) throw new HttpsError('resource-exhausted', 'Please try again later.');
    tx.set(limit, { count: count + 1, expiresAt: Timestamp.fromMillis((bucket + 2) * 3600000) });
  });
  const application = (await db.doc('applications/' + reference).get()).data();
  if (!application || application.type !== 'student' ||
      String(application.email).trim().toLowerCase() !== email.trim().toLowerCase())
    throw new HttpsError('not-found', 'The reference and email could not be matched.');
  await db.doc('studentNotificationPreferences/' + reference).set({
    enabled, updatedAt: FieldValue.serverTimestamp()
  });
  return { enabled };
});
