const { onDocumentCreated, onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
const { GoogleAuth } = require('google-auth-library');
const { createHash } = require('node:crypto');

const db = getFirestore();
const key = value => createHash('sha256').update(value).digest('hex');
const emailValid = value => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
const stamp = () => FieldValue.serverTimestamp();

async function recordNotice(event, kind, reference) {
  const id = key(event.id);
  const settings = (await db.doc('privateSettings/notifications').get()).data() || {};
  await db.runTransaction(async tx => {
    const notice = db.doc('adminNotifications/' + id);
    if ((await tx.get(notice)).exists) return;
    tx.create(notice, { kind, reference, read: false, createdAt: stamp() });
    if (emailValid(settings.adminEmail)) tx.create(db.doc('notificationOutbox/' + id), {
      to: settings.adminEmail, subject: kind === 'Application received' ? 'New admissions application' : 'New admissions documents',
      text: kind + '. Reference: ' + reference + '. Open your Chimwemwe Connect admissions dashboard to review.',
      state: 'queued', attempts: 0, createdAt: stamp()
    });
  });
}
exports.applicationNotice = onDocumentCreated('applications/{id}', event =>
  recordNotice(event, 'Application received', event.params.id));
exports.uploadNotice = onDocumentCreated('uploads/{id}', event => {
  const upload = event.data.data();
  if (upload.legacyImport === true) return;
  return recordNotice(event, 'Documents received', upload.applicationRef || event.params.id);
});

exports.statusNotice = onDocumentUpdated('tracking/{id}', async event => {
  const before = event.data.before.data(), after = event.data.after.data();
  if (before.status === after.status) return;
  const id = key(event.id), ref = db.doc('statusHistory/' + event.params.id);
  const application = (await db.doc('applications/' + event.params.id).get()).data();
  await db.runTransaction(async tx => {
    const history = (await tx.get(ref)).data()?.events || [];
    const preference = (await tx.get(db.doc('studentNotificationPreferences/' + event.params.id))).data();
    if (history.some(item => item.id === id)) return;
    const events = [...history.filter(item => item.id !== id), {
      id, status: after.status, at: after.updatedAt || Timestamp.now()
    }].sort((a, b) => a.at.toMillis() - b.at.toMillis()).slice(-30);
    tx.set(ref, { events });
    if (application?.type === 'student' && preference?.enabled === true && emailValid(application.email)) {
      tx.set(db.doc('notificationOutbox/' + id), {
        to: application.email, studentReference: event.params.id, subject: 'Chimwemwe Connect application status updated',
        text: 'Your application ' + event.params.id + ' status is now ' + after.status + '. Check your reference on Chimwemwe Connect for details.',
        state: 'queued', attempts: 0, createdAt: stamp()
      });
    }
  });
});

// Configure the Resend key in Secret Manager and sender in privateSettings/notifications.
// Keep the outbox queued until both are available. Provider idempotency prevents duplicate sends.
exports.deliverNotifications = onSchedule({ schedule: 'every 5 minutes', maxInstances: 1, timeoutSeconds: 300 }, async () => {
  const settings = (await db.doc('privateSettings/notifications').get()).data() || {};
  if (!emailValid(settings.from)) return;
  let apiKey;
  try {
    const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
    const client = await auth.getClient();
    const project = await auth.getProjectId();
    const result = await client.request({ url: 'https://secretmanager.googleapis.com/v1/projects/' + project + '/secrets/RESEND_API_KEY/versions/latest:access' });
    apiKey = Buffer.from(result.data.payload.data, 'base64').toString('utf8');
  } catch {
    console.warn('Email delivery is waiting for Secret Manager configuration.');
    return;
  }
  const pending = await db.collection('notificationOutbox').where('state', '==', 'queued').limit(100).get();
  for (const entry of pending.docs) {
    const claimed = await db.runTransaction(async tx => {
      const snap = await tx.get(entry.ref), data = snap.data();
      if (!data || data.state !== 'queued' || (data.retryAt && data.retryAt.toMillis() > Date.now())) return null;
      tx.update(entry.ref, { state: 'sending', retryAt: Timestamp.fromMillis(Date.now() + 10 * 60 * 1000) });
      return data;
    });
    if (!claimed) continue;
    if (claimed.studentReference || claimed.subject === 'Chimwemwe Connect application status updated') {
      const preference = claimed.studentReference
        ? (await db.doc('studentNotificationPreferences/' + claimed.studentReference).get()).data() : null;
      if (preference?.enabled !== true) {
        await entry.ref.update({ state: 'skipped' });
        continue;
      }
    }
    try {
      const response = await fetch('https://api.resend.com/emails', { method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json', 'Idempotency-Key': entry.id },
        body: JSON.stringify({ from: settings.from, to: [claimed.to], subject: claimed.subject, text: claimed.text }) });
      if (!response.ok) throw new Error('Delivery rejected');
      await entry.ref.update({ state: 'sent', sentAt: stamp() });
    } catch {
      const attempts = (claimed.attempts || 0) + 1;
      await entry.ref.update({ state: attempts >= 5 ? 'failed' : 'queued', attempts,
        retryAt: Timestamp.fromMillis(Date.now() + Math.min(60, 2 ** attempts) * 60000) });
    }
  }
  const abandoned = await db.collection('notificationOutbox').where('state', '==', 'sending').limit(100).get();
  for (const entry of abandoned.docs) {
    if (entry.data().retryAt?.toMillis() < Date.now()) await entry.ref.update({ state: 'queued' });
  }
});
