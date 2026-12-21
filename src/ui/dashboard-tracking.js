import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import { getFirestore, doc, getDoc } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-functions.js';
import { renderApplicationProgress } from './timeline-view.js?v=decisions-4';
import { firebaseConfig } from '../data/firebase-config.js';
const app = initializeApp(firebaseConfig, 'student-dashboard');
const db = getFirestore(app);
const $ = id => document.getElementById(id);
window.__dashboardTrackingReady = true;
const result = $('dash-track-result');
const timeline = $('dash-timeline');
const validRef = ref => /^[A-Za-z0-9]{20}$/.test(ref);
function dateLabel(value) {
  const date = value?.toDate?.();
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : '';
}
function showTimeline(history, tracking) {
  const model = window.ChimTimeline;
  renderApplicationProgress($('dash-progress-steps'), history, tracking.status, tracking);
  $('dash-timeline-guide').textContent = model.guidance[tracking.status] || 'Contact admissions for the next step.';
  const list = $('dash-timeline-events');
  list.replaceChildren();
  for (const event of model.events(history, tracking.status, tracking.updatedAt).reverse()) {
    const item = document.createElement('li');
    const date = dateLabel(event.at);
    item.textContent = event.status + (date ? ' · ' + date : '');
    list.append(item);
  }
  timeline.hidden = false;
}
$('dash-track-form').addEventListener('submit', async event => {
  event.preventDefault();
  const ref = $('dash-reference').value.trim();
  timeline.hidden = true;
  window.chimCurrentTrackingStatus = null;
  window.dispatchEvent(new Event('chim-tracking-change'));
  if (!validRef(ref)) { result.textContent = 'Enter the 20 character reference from your submission.'; return; }
  result.textContent = 'Checking application status…';
  try {
    const snapshot = await getDoc(doc(db, 'tracking', ref));
    if (!snapshot.exists()) { result.textContent = 'Reference not found. Check it and try again.'; return; }
    const tracking = snapshot.data();
    window.chimCurrentTrackingStatus = tracking.status;
    window.dispatchEvent(new Event('chim-tracking-change'));
    result.textContent = 'Application status: ' + tracking.status;
    let history = [];
    try {
      const log = await getDoc(doc(db, 'statusHistory', ref));
      history = log.data()?.events || [];
    } catch {}
    showTimeline(history, tracking);
    $('dash-notify-reference').value = ref;
  } catch { result.textContent = 'Status is unavailable right now. Please try again later.'; }
});
const setNotifications = httpsCallable(getFunctions(app), 'setStudentNotifications');
$('dash-notifications-form').addEventListener('submit', async event => {
  event.preventDefault();
  const output = $('dash-notify-result');
  const reference = $('dash-notify-reference').value.trim();
  const email = $('dash-notify-email').value.trim();
  const enabled = event.submitter?.value === 'enable';
  if (!validRef(reference)) { output.textContent = 'Enter your 20 character reference.'; return; }
  const buttons = [...event.currentTarget.querySelectorAll('button')];
  buttons.forEach(b => b.disabled = true);
  output.textContent = 'Saving preference…';
  try {
    await setNotifications({ reference, email, enabled });
    output.textContent = enabled ? 'Email updates enabled for this application.' : 'Email updates stopped for this application.';
    $('dash-notify-email').value = '';
  } catch (error) {
    output.textContent = error.code === 'functions/not-found' ? 'The reference and email could not be matched.' :
      error.code === 'functions/resource-exhausted' ? 'Too many attempts. Please try again later.' : 'Could not save your preference. Please try again later.';
  } finally { buttons.forEach(b => b.disabled = false); }
});
