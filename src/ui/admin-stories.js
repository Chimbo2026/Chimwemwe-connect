import { collection, doc, getDocs, setDoc, serverTimestamp, Timestamp, limit, query } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';

export function setupStoryAdmin(db) {
  const $ = id => document.getElementById(id);
  const form = $('story-admin-form'), list = $('story-admin-list'), message = $('story-admin-message');
  let editing = null, enabled = false, generation = 0;
  function reset() {
    editing = null;
    form.reset();
    $('story-save').textContent = 'Save draft';
    $('story-cancel').hidden = true;
  }
  function clear() {
    enabled = false; generation++; reset(); list.replaceChildren(); message.textContent = '';
  }
  function edit(id, data) {
    editing = id;
    for (const key of ['name','country','university','program','intake','quote']) form.elements[key].value = data[key] || '';
    form.elements.consent.checked = data.consent === true;
    form.elements.consentDate.value = data.consentAt?.toDate().toISOString().slice(0,10) || '';
    $('story-cancel').hidden = false;
    $('story-save').textContent = data.status === 'published' ? 'Save as draft / unpublish' : 'Save draft';
    form.scrollIntoView({block:'nearest'});
  }
  async function load() {
    enabled = true;
    const token = ++generation;
    try {
      const snapshot = await getDocs(query(collection(db, 'studentStories'), limit(100)));
      if (!enabled || token !== generation) return;
      list.replaceChildren();
      if (snapshot.empty) { list.textContent = 'No stories yet.'; return; }
      for (const entry of snapshot.docs) {
        const data = entry.data(), row = document.createElement('article');
        row.className = 'admin-card';
        const title = document.createElement('strong');
        title.textContent = data.name + ' · ' + data.status;
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'button secondary'; button.textContent = 'Edit';
        button.onclick = () => edit(entry.id, data);
        row.append(title, button); list.append(row);
      }
    } catch { if (enabled && token === generation) list.textContent = 'Could not load stories. Check admin access and Firestore rules.'; }
  }
  $('story-cancel').onclick = reset;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!enabled) return;
    const publish = event.submitter?.value === 'published';
    const fields = form.elements;
    const consent = fields.consent.checked;
    const date = fields.consentDate.value;
    const consentDate = date ? new Date(date + 'T00:00:00Z') : null;
    if (publish && (!consent || !consentDate || !Number.isFinite(consentDate.getTime()) || consentDate > new Date())) {
      message.textContent = 'Confirm written permission and enter its date before publishing.'; return;
    }
    const data = Object.fromEntries(['name','country','university','program','intake','quote'].map(key => [key, fields[key].value.trim()]));
    if (Object.values(data).some(value => !value)) { message.textContent = 'Complete all story fields.'; return; }
    Object.assign(data, {status:publish ? 'published' : 'draft', consent, consentAt:consent && consentDate ? Timestamp.fromDate(consentDate) : null, updatedAt:serverTimestamp()});
    const buttons = [...form.querySelectorAll('button')]; buttons.forEach(b => b.disabled = true);
    try {
      const ref = editing ? doc(db, 'studentStories', editing) : doc(collection(db, 'studentStories'));
      await setDoc(ref, data);
      reset(); message.textContent = publish ? 'Story published on the student stories page.' : 'Draft saved privately.';
      await load();
    } catch { message.textContent = 'Could not save the story. Check your admin access and try again.'; }
    finally { buttons.forEach(b => b.disabled = false); }
  });
  return {load, clear};
}
