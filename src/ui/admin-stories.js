import { prepareStoryPhoto, validStoryPhoto } from './story-photo.js';
import { storyCard } from './story-card.js';
import { collection, doc, getDocs, setDoc, serverTimestamp, Timestamp, limit, query } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';

export function setupStoryAdmin(db) {
  const $ = id => document.getElementById(id);
  const form = $('story-admin-form'), list = $('story-admin-list'), message = $('story-admin-message');
  let editing = null, enabled = false, generation = 0, photo = '', photoGeneration = 0, processing = false;
  const file = $('story-photo-file'), tools = $('story-photo-tools'), preview = $('story-photo-preview');
  function showPhoto() {
    tools.hidden = !photo;
    if (photo) preview.src = photo; else preview.removeAttribute('src');
  }
  function clearPhoto() {
    photoGeneration++; processing = false; photo = ''; file.value = '';
    form.elements.photoConsent.checked = false; showPhoto();
  }
  file.addEventListener('change', async () => {
    const selected = file.files[0];
    clearPhoto();
    if (!selected) return;
    const token = ++photoGeneration;
    processing = true; message.textContent = 'Preparing photo…';
    try {
      const result = await prepareStoryPhoto(selected);
      if (token !== photoGeneration) return;
      photo = result; showPhoto(); message.textContent = 'Photo ready. Confirm permission before publishing.';
    } catch (error) {
      if (token === photoGeneration) message.textContent = error.message || 'Could not prepare this photo.';
    } finally { if (token === photoGeneration) processing = false; }
  });
  $('story-photo-remove').onclick = clearPhoto;
  $('story-preview-toggle').onclick = () => {
    if (processing) { message.textContent = 'Please wait for the photo to finish processing.'; return; }
    const values = Object.fromEntries(['name','country','university','program','intake','headline','quote'].map(key => [key, form.elements[key].value.trim()]));
    values.photo = photo; values.featured = form.elements.featured.checked;
    const host = $('story-card-preview');
    host.replaceChildren(storyCard(values)); host.hidden = false;
    host.scrollIntoView({block:'nearest'});
  };
  function reset() {
    editing = null;
    form.reset(); clearPhoto(); $('story-card-preview').hidden = true;
    $('story-card-preview').replaceChildren();
    $('story-save').textContent = 'Save draft';
    $('story-cancel').hidden = true;
  }
  function clear() {
    enabled = false; generation++; reset(); list.replaceChildren(); message.textContent = '';
  }
  function edit(id, data) {
    editing = id;
    for (const key of ['name','country','university','program','intake','headline','quote']) form.elements[key].value = data[key] || '';
    clearPhoto(); photo = validStoryPhoto(data.photo) ? data.photo : ''; showPhoto();
    form.elements.photoConsent.checked = data.photoConsent === true;
    form.elements.featured.checked = data.featured === true;
    $('story-card-preview').hidden = true;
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
    if (processing) { message.textContent = 'Please wait for the photo to finish processing.'; return; }
    const publish = event.submitter?.value === 'published';
    const fields = form.elements;
    const consent = fields.consent.checked;
    if (publish && photo && !fields.photoConsent.checked) {
      message.textContent = 'Confirm written permission for the photo before publishing.'; return;
    }
    const date = fields.consentDate.value;
    const consentDate = date ? new Date(date + 'T00:00:00Z') : null;
    if ((consentDate && (!Number.isFinite(consentDate.getTime()) || consentDate > new Date())) ||
        (publish && (!consent || !consentDate))) {
      message.textContent = 'Confirm written permission and enter its date before publishing.'; return;
    }
    const data = Object.fromEntries(['name','country','university','program','intake','quote'].map(key => [key, fields[key].value.trim()]));
    if (Object.values(data).some(value => !value)) { message.textContent = 'Complete all story fields.'; return; }
    Object.assign(data, {headline:fields.headline.value.trim(), photo, photoConsent: Boolean(photo && fields.photoConsent.checked),
      featured:fields.featured.checked, status:publish ? 'published' : 'draft', consent, consentAt:consent && consentDate ? Timestamp.fromDate(consentDate) : null, updatedAt:serverTimestamp()});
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
