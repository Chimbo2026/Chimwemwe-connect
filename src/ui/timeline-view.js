import '../data/application-timeline.js?v=documents-3';
import { renderDecisionCard } from './decision-card.js?v=decisions-4';
import '../data/company.js?v=documents-3';

export function renderApplicationProgress(host, history, current, tracking = {}) {
  host.replaceChildren();
  const list = document.createElement('ol');
  list.className = 'application-progress';
  list.setAttribute('aria-label', 'Application milestones');
  const labels = { current: 'Current stage', 'current-action': 'Current stage · action required', recorded: 'Completed · recorded', previous: 'Previous stage · no separate record', upcoming: 'Upcoming' };
  for (const step of globalThis.ChimTimeline.progress(history, current)) {
    const item = document.createElement('li');
    item.dataset.state = step.state;
    if (step.state === 'current' || step.state === 'current-action') item.setAttribute('aria-current', 'step');
    const name = document.createElement('strong');
    name.textContent = step.status;
    const state = document.createElement('span');
    state.textContent = labels[step.state];
    item.append(name, state);
    list.append(item);
  }
  host.append(list);
  if (current === 'Decision received') host.prepend(renderDecisionCard(tracking));
  if (current === 'Documents needed') {
    const notice = document.createElement('section');
    notice.className = 'progress-notice progress-action';
    const title = document.createElement('strong');
    title.textContent = '⚠ Documents needed · Action required';
    const copy = document.createElement('p');
    copy.textContent = 'Upload the requested documents or contact admissions to confirm what is needed. An administrator will review them before updating your status.';
    const actions = document.createElement('div');
    actions.className = 'progress-actions';
    const upload = document.createElement('a');
    upload.href = '/?upload=1';
    upload.textContent = 'Upload documents';
    actions.append(upload);
    const company = globalThis.ChimwemweCompany;
    const phone = [company?.whatsapp, company?.publicSupportWhatsApp].find(value => /^\d{8,15}$/.test(value || ''));
    if (phone) {
      const contact = document.createElement('a');
      contact.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent('Hi Chimwemwe Connect, my application needs documents. Please let me know what to upload.');
      contact.target = '_blank';
      contact.rel = 'noopener noreferrer';
      contact.textContent = 'Contact us on WhatsApp ↗';
      actions.append(contact);
    }
    notice.append(title, copy, actions);
    host.prepend(notice);
  } else if (current === 'Closed') {
    const notice = document.createElement('p');
    notice.className = 'progress-notice';
    notice.textContent = 'Application closed · Contact admissions if you need clarification.';
    host.append(notice);
  }
}
