import { renderApplicationProgress } from './src/ui/timeline-view.js?v=decisions-4';
import { decisionOutcomes } from './src/ui/decision-card.js?v=decisions-4';
import { setupStoryAdmin } from './src/ui/admin-stories.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signInAnonymously, signOut, onAuthStateChanged, sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js';
import { getFirestore, collection, doc, writeBatch, serverTimestamp, getDoc, getDocs, query, orderBy, limit, startAfter, setDoc } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-functions.js';

const config = {
  apiKey: 'AIzaSyDlfNR1wJELzEeqX2rFZfDxOM-Fi2kM4Vg',
  authDomain: 'chimwemwe-connect-e9ac7.firebaseapp.com',
  projectId: 'chimwemwe-connect-e9ac7',
  storageBucket: 'chimwemwe-connect-e9ac7.firebasestorage.app',
  appId: '1:639654311859:web:66608f3d7c303a0b3cfdc6'
};
const app = initializeApp(config);
// Enable after configuring Firebase Storage and Anonymous Authentication.
const DOCUMENT_UPLOADS_ENABLED = true;
if (DOCUMENT_UPLOADS_ENABLED) {
  document.documentElement.classList.add('uploads-enabled');
  document.getElementById('upload-submit-btn').disabled = false;
}
const db = getFirestore(app);
const storyAdmin = setupStoryAdmin(db);
const auth = getAuth(app);
// Keep anonymous upload sessions separate from administrator sign-in.
const uploadApp = initializeApp(config, 'document-upload');
const uploadAuth = getAuth(uploadApp);
const uploadDb = getFirestore(uploadApp);
const requestGrant = httpsCallable(getFunctions(uploadApp), 'requestUploadGrant');
const downloadScreenedDocument = httpsCallable(getFunctions(app), 'downloadScreenedDocument', { timeout: 180000 });
const submitDocumentFile = httpsCallable(getFunctions(uploadApp), 'submitDocumentFile', { timeout: 120000 });
let uploadSession;
async function ensureUploadSession() {
  if (!uploadSession) uploadSession = (async () => {
    await uploadAuth.authStateReady();
    return uploadAuth.currentUser || (await signInAnonymously(uploadAuth)).user;
  })().catch(error => { uploadSession = null; throw error; });
  return uploadSession;
}
window.__requestChimwemweUpload = async filenames => {
  await ensureUploadSession();
  return (await requestGrant({ filenames })).data.uploadId;
};

window.__submitChimwemweApplication = async payload => {
  const application = doc(collection(db, 'applications'));
  const batch = writeBatch(db);
  batch.set(application, { ...payload, createdAt: serverTimestamp() });
  batch.set(doc(db, 'tracking', application.id), { status: 'Received', updatedAt: serverTimestamp() });
  await batch.commit();
  return application.id;
};

window.__uploadChimwemweFile = async (uploadId, filename, file) => {
  if (!DOCUMENT_UPLOADS_ENABLED) throw new Error('Document uploads are paused');
  await ensureUploadSession();
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 16384) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
  }
  const result = await submitDocumentFile({ uploadId, filename, content: btoa(binary) });
  return result.data.path;
};
window.__recordChimwemweUpload = async (uploadId, details, paths) => {
  const user = await ensureUploadSession();
  await setDoc(doc(uploadDb, 'uploads', uploadId), {
    ownerUid: user.uid, studentName: details.name.slice(0,120), contact: details.contact.slice(0,160),
    target: details.target.slice(0,160), applicationRef: details.reference.slice(0,80),
    paths, createdAt: serverTimestamp()
  });
};

const $ = id => document.getElementById(id);
const statuses = ['Received', 'In review', 'Documents needed', 'Submitted to university', 'Decision received', 'Closed'];
const trackingDialog = $('tracking-dialog');
const adminDialog = $('admin-dialog');
document.querySelectorAll('.js-track-open').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.reference) {
    $('tracking-reference').value = button.dataset.reference;
    $('tracking-result').replaceChildren();
  }
  trackingDialog.showModal();
}));
document.querySelectorAll('.js-admin-open').forEach(button => button.addEventListener('click', () => adminDialog.showModal()));
if (new URLSearchParams(location.search).get('admin') === '1') adminDialog.showModal();
document.querySelectorAll('.js-privacy-open').forEach(button => button.addEventListener('click', () => $('privacy-dialog').showModal()));
document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => $(button.dataset.closeDialog).close()));
$('tracking-form').addEventListener('submit', async event => {
  event.preventDefault();
  const output = $('tracking-result');
  const id = $('tracking-reference').value.trim();
  output.replaceChildren(element('p', 'Looking up your application…'));
  if (!/^[A-Za-z0-9]{20}$/.test(id)) {
    output.replaceChildren(element('p', 'Enter the 20-character reference from your submission.'));
    return;
  }
  try {
    const result = await getDoc(doc(db, 'tracking', id));
    if (!result.exists()) {
      output.replaceChildren(element('p', 'Reference not found. Check your 20-character reference and try again.'));
      return;
    }
    const currentStatus = result.data().status || 'Received';
    const card = element('div', '', 'track-card');
    card.append(element('p', `Current status: ${currentStatus}`, 'track-status-head'));
    const progress = element('div', '');
    renderApplicationProgress(progress, [], currentStatus, result.data());
    card.append(progress);
    output.replaceChildren(card);
    try {
      const history = await getDoc(doc(db, 'statusHistory', id));
      const events = history.data()?.events || [];
      renderApplicationProgress(progress, events, currentStatus, result.data());
      if (events.length) {
        const list = element('ul', '', 'track-history-list');
        for (const item of events) list.append(element('li', item.status + (item.at?.toDate ? ' · ' + item.at.toDate().toLocaleString() : '')));
        card.append(element('p', 'Status history', 'track-history-title'), list);
      }
    } catch { /* Current status remains available if history cannot load. */ }
  } catch { output.replaceChildren(element('p', 'Tracking is unavailable. Please try again later.')); }
});

function clearAdmin() {
  storyAdmin.clear();
  $('research-links').replaceChildren();
  $('admin-applications').replaceChildren();
  $('admin-uploads').replaceChildren();
  $('admin-notifications').replaceChildren();
  $('admin-content').hidden = true;
  $('admin-login').hidden = false;
}
function updateAdminView() {
  const search = $('admin-search').value.trim().toLowerCase();
  const status = $('admin-filter').value;
  const university = $('admin-university').value;
  const documents = $('admin-document-filter').value;
  let visible = 0;
  for (const card of $('admin-applications').querySelectorAll('.admin-card')) {
    const matches = card.textContent.toLowerCase().includes(search) && (!status || card.dataset.status === status) &&
      (!university || JSON.parse(card.dataset.universities).includes(university)) &&
      (!documents || (documents === 'yes') === (card.dataset.hasUploads === 'true'));
    card.hidden = !matches;
    if (matches) visible++;
  }
  for (const card of $('admin-uploads').querySelectorAll('.admin-card')) {
    card.hidden = !card.textContent.toLowerCase().includes(search);
  }
  $('admin-filter-count').textContent = `${visible} matching applications.`;
  const cards = [...$('admin-applications').querySelectorAll('.admin-card')];
  $('admin-total').textContent = cards.length;
  $('admin-new').textContent = cards.filter(card => card.dataset.status === 'Received').length;
  $('admin-pending').textContent = cards.filter(card => !['Closed', 'Decision received'].includes(card.dataset.status)).length;
  $('admin-submitted').textContent = cards.filter(card => card.dataset.status === 'Submitted to university').length;
  $('admin-file-count').textContent = $('admin-uploads').querySelectorAll('.admin-card').length;
  $('admin-files').textContent = [...$('admin-uploads').querySelectorAll('.admin-card')].reduce((sum, card) => sum + Number(card.dataset.files || 0), 0);
}
$('admin-search').addEventListener('input', updateAdminView);
$('admin-filter').addEventListener('change', updateAdminView);
$('admin-university').addEventListener('change', updateAdminView);
$('admin-document-filter').addEventListener('change', updateAdminView);
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
async function loadAdmin() {
  $('admin-message').textContent = 'Loading applications…';
  try {
    async function allRecords(name) {
      const records = [];
      let cursor;
      while (true) {
        const constraints = [orderBy('createdAt', 'desc'), limit(100)];
        if (cursor) constraints.push(startAfter(cursor));
        const page = await getDocs(query(collection(db, name), ...constraints));
        records.push(...page.docs);
        if (page.size < 100) return records;
        cursor = page.docs[page.docs.length - 1];
      }
    }
    const [applications, uploads] = await Promise.all([allRecords('applications'), allRecords('uploads')]);
    const linked = new Set(uploads.map(entry => entry.data().applicationRef).filter(Boolean));
    const universities = new Set(applications.flatMap(entry => entry.data().shortlistedUniversities || []));
    const universityFilter = $('admin-university'), selected = universityFilter.value;
    universityFilter.replaceChildren(new Option('All universities', ''));
    for (const name of [...universities].sort()) universityFilter.add(new Option(name, name));
    if (universities.has(selected)) universityFilter.value = selected;
    const tracks = new Map();
    for (let i = 0; i < applications.length; i += 20) {
      const batch = await Promise.all(applications.slice(i, i + 20).map(entry => getDoc(doc(db, 'tracking', entry.id))));
      batch.forEach(entry => tracks.set(entry.id, entry));
    }
    const decisions = new Map();
    const decisionRefs = applications.filter(entry => tracks.get(entry.id)?.data()?.status === 'Decision received');
    for (let i = 0; i < decisionRefs.length; i += 20) {
      const batch = await Promise.all(decisionRefs.slice(i, i + 20).map(entry => getDoc(doc(db, 'applicationDecisions', entry.id))));
      batch.forEach(entry => decisions.set(entry.id, entry.exists() ? entry.data() : {}));
    }
    const list = $('admin-applications');
    list.replaceChildren();
    for (const entry of applications) {
      const data = entry.data();
      const card = element('article', '', 'admin-card');
      card.dataset.universities = JSON.stringify(data.shortlistedUniversities || []);
      card.dataset.hasUploads = String(linked.has(entry.id));
      card.append(element('h3', data.fullName || data.organization || 'Enquiry'));
      card.append(element('p', `Reference ${entry.id} · ${data.email || ''} · ${data.country || ''}`));
      card.append(element('p', [data.contact, data.degree, data.intake, data.major, data.phone].filter(Boolean).join(' · ')));
      if (typeof data.documentsUrl === 'string' && data.documentsUrl.startsWith('https://')) {
        const link = element('a', 'Open supplied document link');
        link.href = data.documentsUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        card.append(link);
      }
      if (data.shortlistedUniversities?.length) card.append(element('p', `Shortlist ${data.shortlistedUniversities.join(', ')}`));
      card.append(element('p', linked.has(entry.id) ? 'Documents linked' : 'No uploads linked to this reference'));
      if (data.goals || data.partnership) card.append(element('p', data.goals || data.partnership));
      const trackRef = doc(db, 'tracking', entry.id);
      const track = tracks.get(entry.id);
      const select = element('select');
      select.setAttribute('aria-label', `Status for ${entry.id}`);
      for (const status of statuses) select.add(new Option(status, status));
      const trackingData = track.exists() ? track.data() : {};
      const decisionData = decisions.get(entry.id) || {};
      select.value = trackingData.status || 'Received';
      const decisionFields = element('div', '', 'admin-decision-fields');
      const outcomeLabel = element('label', 'University decision outcome');
      const outcome = element('select');
      outcome.add(new Option('Not specified', ''));
      for (const value of decisionOutcomes) outcome.add(new Option(value, value));
      outcome.value = decisionData.outcome || '';
      outcomeLabel.append(outcome);
      const messageLabel = element('label', 'Private admissions note (optional)');
      const message = element('textarea');
      message.maxLength = 240;
      message.rows = 3;
      message.value = decisionData.message || '';
      messageLabel.append(message);
      decisionFields.append(outcomeLabel, messageLabel, element('p', 'Admin only. Share the outcome with the student through your approved private channel.'));
      const updateDecisionFields = () => { decisionFields.hidden = select.value !== 'Decision received'; };
      select.addEventListener('change', updateDecisionFields);
      updateDecisionFields();
      card.dataset.status = select.value;
      const save = element('button', 'Save status', 'button');
      save.type = 'button';
      save.addEventListener('click', async () => {
        save.disabled = true;
        try {
          const batch = writeBatch(db);
          batch.set(trackRef, { status: select.value, updatedAt: serverTimestamp() });
          if (select.value === 'Decision received') {
            batch.set(doc(db, 'applicationDecisions', entry.id), {
              outcome: outcome.value, message: message.value.trim(), updatedAt: serverTimestamp()
            });
          }
          await batch.commit();
          card.dataset.status = select.value;
          updateAdminView();
          save.textContent = 'Saved';
        }
        catch { save.textContent = 'Save failed · retry'; }
        finally { save.disabled = false; }
      });
      const controls = element('div', '', 'admin-controls');
      controls.append(select, save); card.append(controls, decisionFields); list.append(card);
    }
    if (!applications.length) list.append(element('p', 'No applications yet.'));
    const uploadList = $('admin-uploads');
    uploadList.replaceChildren();
    for (const entry of uploads) {
      const data = entry.data();
      const card = element('article', '', 'admin-card');
      card.dataset.files = (data.paths || []).length;
      card.append(element('h3', data.studentName || 'Document upload'));
      card.append(element('p', [data.contact, data.target, data.applicationRef].filter(Boolean).join(' · ')));
      for (const path of data.paths || []) {
        const button = element('button', `Screen and download ${path.split('/').pop()}`, 'button secondary');
        const fileMessage = element('p');
        fileMessage.setAttribute('role', 'status');
        button.type = 'button';
        button.addEventListener('click', async () => {
          button.disabled = true;
          fileMessage.textContent = 'Checking file…';
          try {
            button.textContent = 'Screening…';
            const result = await downloadScreenedDocument({ path });
            if (result.data.status !== 'passed') {
              fileMessage.textContent = result.data.status === 'quarantined'
                ? 'Blocked by security checks. Request a fresh copy from the student.'
                : 'Held for review. Request a PDF, image or DOCX copy.';
              return;
            }
            const binary = atob(result.data.content);
            const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
            const blob = new Blob([bytes], { type: 'application/octet-stream' });
            const url = URL.createObjectURL(blob);
            const link = element('a'); link.href = url; link.download = path.split('/').pop(); link.click();
            fileMessage.textContent = 'Download started.';
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          } catch (error) {
            fileMessage.textContent = error.code === 'functions/permission-denied'
              ? 'Administrator access is required. Sign in again.'
              : 'Could not screen or download this file. Please retry.';
          }
          finally { button.disabled = false; button.textContent = `Screen and download ${path.split('/').pop()}`; }
        });
        card.append(button, fileMessage);
      }
      uploadList.append(card);
    }
    if (!uploads.length) uploadList.append(element('p', 'No document uploads yet.'));
    updateAdminView();
    const inbox = $('admin-notifications');
    inbox.replaceChildren();
    const notices = await getDocs(query(collection(db, 'adminNotifications'), orderBy('createdAt', 'desc'), limit(50)));
    for (const entry of notices.docs) {
      const data = entry.data(), card = element('article', '', 'admin-card');
      card.append(element('p', data.kind + ' · ' + data.reference));
      if (!data.read) {
        const button = element('button', 'Mark as read', 'button secondary');
        button.type = 'button';
        button.onclick = async () => {
          try { await setDoc(entry.ref, { read: true }, { merge: true }); button.remove(); }
          catch { button.textContent = 'Retry marking as read'; }
        };
        card.append(button);
      }
      inbox.append(card);
    }
    if (notices.empty) inbox.append(element('p', 'No recent notifications.'));
    $('admin-message').textContent = `Showing ${applications.length} applications and ${uploads.length} uploads.`;
  } catch { $('admin-message').textContent = 'Could not load records. Check your administrator access and Firebase setup.'; }
}
onAuthStateChanged(auth, async user => {
  clearAdmin();
  if (!user) return;
  try {
    const token = await user.getIdTokenResult(true);
    if (token.claims.admin !== true) { await signOut(auth); $('admin-message').textContent = 'This account does not have administrator access.'; return; }
    $('admin-login').hidden = true;
    $('admin-content').hidden = false;
    storyAdmin.load();
    await loadAdmin();
  } catch { $('admin-message').textContent = 'Unable to verify administrator access.'; }
});
$('admin-login').addEventListener('submit', async event => {
  event.preventDefault();
  $('admin-message').textContent = 'Signing in…';
  try { await signInWithEmailAndPassword(auth, $('admin-email').value, $('admin-password').value); $('admin-password').value = ''; }
  catch (error) {
    $('admin-message').textContent = error.code === 'auth/network-request-failed' ? 'Connection failed. Check your internet and retry.' :
      error.code === 'auth/too-many-requests' ? 'Too many attempts. Please wait before trying again.' :
      'Sign-in failed. Check your email and password, or use Set or reset password.';
  }
});
$('admin-reset').addEventListener('click', async () => {
  const email = $('admin-email');
  if (!email.reportValidity()) return;
  const button = $('admin-reset');
  button.disabled = true;
  try {
    await sendPasswordResetEmail(auth, email.value.trim());
    $('admin-message').textContent = 'If this account exists, a password setup link has been sent. Check your inbox and spam folder.';
  } catch {
    $('admin-message').textContent = 'Could not request a password link right now. Please try again later.';
  } finally { button.disabled = false; }
});
$('admin-signout').addEventListener('click', () => signOut(auth));
$('admin-refresh').addEventListener('click', () => { storyAdmin.load(); loadAdmin(); });

$('research-load').addEventListener('click', async () => {
  const host = $('research-links'), button = $('research-load');
  button.disabled = true; host.textContent = 'Loading research links…';
  try {
    const result = await getDocs(collection(db, 'universityResearch'));
    host.replaceChildren();
    for (const source of result.docs.map(doc => doc.data()).sort((a, b) => a.name.localeCompare(b.name))) {
      const row = document.createElement('p');
      const title = document.createElement('strong'); title.textContent = source.name + ' · ' + source.verifiedOn;
      row.append(title);
      for (const [index, url] of source.links.entries()) {
        if (!/^https:\/\//.test(url)) continue;
        const link = document.createElement('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
        link.textContent = 'Official notice ' + (index + 1) + ' ↗';
        row.append(document.createTextNode(' · '), link);
      }
      host.append(row);
    }
  } catch { host.textContent = 'Research links are unavailable. Sign in with an administrator account and try again.'; }
  finally { button.disabled = false; }
});
