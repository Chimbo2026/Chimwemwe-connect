import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import { getFirestore, doc, getDoc } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';
import { firebaseConfig } from '../data/firebase-config.js';
const app = initializeApp(firebaseConfig, 'student-dashboard');
const db = getFirestore(app);
window.__dashboardTrackingReady = true;
const form = document.getElementById('dash-track-form');
const result = document.getElementById('dash-track-result');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const ref = document.getElementById('dash-reference').value.trim();
  if (!/^[A-Za-z0-9]{20}$/.test(ref)) { result.textContent = 'Enter the 20 character reference from your submission.'; return; }
  result.textContent = 'Checking application status…';
  try {
    const snapshot = await getDoc(doc(db, 'tracking', ref));
    result.textContent = snapshot.exists() ? 'Application status: ' + snapshot.data().status : 'Reference not found. Check it and try again.';
  } catch { result.textContent = 'Status is unavailable right now. Please try again later.'; }
});
