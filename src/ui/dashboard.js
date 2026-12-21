(() => {
  const $ = id => document.getElementById(id);
  const data = ChimwemweDashboardData;
  const universities = ChimwemweData.universities;
  const planKey = 'chimwemwe_dashboard_plan_v1';
  const shortlistKey = 'chimwemwe_shortlist_v1';
  const referenceKey = 'chimwemwe_dashboard_reference_v1';
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { $('dash-save').textContent = 'Browser storage is unavailable. Changes may not be saved.'; return false; }
  }
  const plan = read(planKey, {});
  const degree = $('dash-degree'), university = $('dash-university'), language = $('dash-language');
  for (const u of universities) university.add(new Option(u.name, u.key));
  degree.value = [...degree.options].some(o => o.value === plan.degree) ? plan.degree : '';
  university.value = universities.some(u => u.key === plan.university) ? plan.university : '';
  language.value = ['en','zh','unknown'].includes(plan.language) ? plan.language : 'unknown';
  plan.contexts = plan.contexts && typeof plan.contexts === 'object' ? plan.contexts : {};
  const current = () => universities.find(u => u.key === university.value);
  const contextKey = () => [degree.value || 'undecided', university.value || 'undecided', language.value].join('|');
  function context() {
    const key = contextKey();
    const c = plan.contexts[key] || {};
    return {checked:Array.isArray(c.checked) ? c.checked : [], optional:Array.isArray(c.optional) ? c.optional : []};
  }
  function save() {
    plan.degree = degree.value; plan.university = university.value; plan.language = language.value;
    if (write(planKey, plan)) $('dash-save').textContent = 'Study plan saved on this device.';
  }
  function saveContext(c) { plan.contexts[contextKey()] = c; save(); }
  function progress() {
    const c = context();
    const ids = [...data.suggested(degree.value, language.value), ...c.optional.filter(id => data.optional.includes(id))];
    const result = data.progress(ids, c.checked);
    const next=ids.find(id=>!c.checked.includes(id));
    const draft = read('chimwemwe_application_draft_v1_student', null);
    const activeDraft = Boolean(draft?.savedAt && Date.now() - draft.savedAt < 7 * 24 * 60 * 60 * 1000 && Number.isInteger(draft.step));
    const [message, href, label] = ChimNextAction.nextAction({status:window.chimCurrentTrackingStatus, draft:activeDraft,
      degree:degree.value, university:university.value, nextItem:next, items:data.items});
    $('dash-next-action').textContent = message;
    $('dash-next-link').href = href;
    $('dash-next-link').textContent = label + ' →';
    $('dash-next-progress').textContent = result.count + ' of ' + result.total + ' suggested items ready';
    $('dash-progress').value = result.percent;
    $('dash-progress-label').textContent = result.percent + '% ready · ' + result.count + ' of ' + result.total + ' selected items';
  }
  window.addEventListener('chim-tracking-change', () => progress());
  function checkRow(id, checked, onChange, label, description) {
    const row = document.createElement('label'); row.className = 'check';
    const input = document.createElement('input'); input.type = 'checkbox'; input.checked = checked;
    const copy = document.createElement('span');
    const title = document.createElement('strong'); title.textContent = label;
    const note = document.createElement('small'); note.textContent = description;
    copy.append(title, note); row.append(input, copy);
    input.addEventListener('change', () => onChange(input.checked));
    return row;
  }
  function renderChecklist() {
    const host = $('dash-checklist'), optional = $('dash-optional');
    host.replaceChildren(); optional.replaceChildren();
    const c = context();
    for (const id of data.suggested(degree.value, language.value)) {
      const [title, note] = data.items[id];
      const detail = id === 'language' && language.value !== 'unknown'
        ? 'Confirm accepted ' + (language.value === 'en' ? 'English' : 'Chinese') + ' tests, scores or exemptions for your program.' : note;
      host.append(checkRow(id, c.checked.includes(id), checked => {
        const next = context(); next.checked = next.checked.filter(x => x !== id);
        if (checked) next.checked.push(id);
        saveContext(next); progress();
      }, title, detail));
    }
    for (const id of data.optional) {
      const [title, note] = data.items[id];
      const group = document.createElement('div');
      group.append(checkRow(id, c.optional.includes(id), included => {
        const next = context(); next.optional = next.optional.filter(x => x !== id);
        if (included) next.optional.push(id);
        else next.checked = next.checked.filter(x => x !== id);
        saveContext(next); renderChecklist();
      }, 'Include ' + title, note));
      if (c.optional.includes(id)) group.append(checkRow(id, c.checked.includes(id), checked => {
        const next = context(); next.checked = next.checked.filter(x => x !== id);
        if (checked) next.checked.push(id);
        saveContext(next); progress();
      }, title + ' ready', 'Check when prepared.'));
      optional.append(group);
    }
    progress();
  }
  function shortlist() {
    const list = read(shortlistKey, []);
    return Array.isArray(list) ? [...new Set(list.filter(key => universities.some(u => u.key === key && u.offers)))].slice(0,3) : [];
  }
  function renderShortlist() {
    const host = $('dash-saved-list'), list = shortlist(); host.replaceChildren();
    if (!list.length) { const p = document.createElement('p'); p.textContent = 'No universities saved yet.'; host.append(p); }
    for (const key of list) {
      const u = universities.find(x => x.key === key);
      const row = document.createElement('div'); row.className = 'actions';
      const link = document.createElement('a'); link.href = '/universities/' + u.id; link.textContent = u.name;
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'secondary'; remove.textContent = 'Remove';
      remove.setAttribute('aria-label', 'Remove ' + u.name + ' from shortlist');
      remove.onclick = () => { if (write(shortlistKey, shortlist().filter(x => x !== key))) renderShortlist(); };
      row.append(link, remove); host.append(row);
    }
    const selected = current();
    $('dash-shortlist').disabled = !selected?.offers || list.includes(selected.key) || list.length >= 3;
    $('dash-shortlist').textContent = selected && list.includes(selected.key) ? 'Already shortlisted' : 'Add to shortlist';
  }
  function renderSource() {
    const host = $('dash-source'); host.replaceChildren();
    const u = current();
    if (!u) { host.textContent = 'Select a university to see its official source.'; return; }
    const languageHint = u.teachingLanguage === 'en' ? ' This university lists English-taught study.' :
      u.teachingLanguage === 'zh' ? ' This university lists Chinese-taught study.' :
      u.teachingLanguage === 'both' ? ' This university lists English and Chinese options.' : ' Confirm the teaching language for your program.';
    host.append(document.createTextNode('Confirm ' + u.name + ' requirements with '));
    const link = document.createElement('a'); link.href = u.sourceUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.textContent = 'the official university notice ↗'; host.append(link, document.createTextNode('.' + languageHint));
  }
  for (const field of [degree, university, language]) field.addEventListener('change', () => {
    save(); renderSource(); renderShortlist(); renderChecklist();
  });
  $('dash-shortlist').onclick = () => {
    const u = current(), list = shortlist();
    if (u?.offers && !list.includes(u.key) && list.length < 3 && write(shortlistKey, [...list,u.key])) renderShortlist();
  };
  const draft = read('chimwemwe_application_draft_v1_student', null);
  if (draft?.savedAt && Date.now() - draft.savedAt < 7 * 24 * 60 * 60 * 1000 && Number.isInteger(draft.step)) {
    $('dash-draft-status').textContent = 'Saved application draft · Step ' + (Math.max(0, Math.min(2, draft.step)) + 1) + ' of 3';
    $('dash-resume').textContent = 'Resume application draft';
  } else $('dash-draft-status').textContent = 'No active application draft saved on this device.';
  $('dash-track-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!window.__dashboardTrackingReady) $('dash-track-result').textContent = 'Status service is loading or unavailable. Please try again.';
  });
  const reference = $('dash-reference');
  function savedReference() { try { return localStorage.getItem(referenceKey) || ''; } catch { return ''; } }
  reference.value = savedReference();
  $('dash-clear-reference').hidden = !reference.value;
  $('dash-save-reference').onclick = () => {
    const value = reference.value.trim();
    if (!/^[A-Za-z0-9]{20}$/.test(value)) { $('dash-track-result').textContent = 'Enter the 20 character reference from your submission.'; return; }
    try { localStorage.setItem(referenceKey, value); $('dash-clear-reference').hidden = false; $('dash-track-result').textContent = 'Reference saved on this device.'; }
    catch { $('dash-track-result').textContent = 'Reference could not be saved on this device.'; }
  };
  $('dash-clear-reference').onclick = () => {
    try { localStorage.removeItem(referenceKey); } catch {}
    reference.value = ''; $('dash-clear-reference').hidden = true; $('dash-track-result').textContent = 'Saved reference removed.';
  };
  $('dash-reset').onclick = () => {
    try { localStorage.removeItem(planKey); localStorage.removeItem(referenceKey); } catch {}
    plan.contexts = {}; degree.value = ''; university.value = ''; language.value = 'unknown';
    reference.value = ''; $('dash-clear-reference').hidden = true; $('dash-track-result').textContent = '';
    renderSource(); renderShortlist(); renderChecklist();
    $('dash-reset-message').textContent = 'Dashboard plan and saved reference cleared. Your shortlist and application drafts are unchanged.';
  };
  window.addEventListener('storage', e => { if (e.key === shortlistKey) renderShortlist(); });
  renderSource(); renderShortlist(); renderChecklist();
})();
