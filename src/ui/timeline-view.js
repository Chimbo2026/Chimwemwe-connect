import '../data/application-timeline.js';

export function renderApplicationProgress(host, history, current) {
  host.replaceChildren();
  const list = document.createElement('ol');
  list.className = 'application-progress';
  list.setAttribute('aria-label', 'Application milestones');
  const labels = { current: 'Current stage', recorded: 'Completed · recorded', previous: 'Previous stage · no separate record', upcoming: 'Upcoming' };
  for (const step of globalThis.ChimTimeline.progress(history, current)) {
    const item = document.createElement('li');
    item.dataset.state = step.state;
    if (step.state === 'current') item.setAttribute('aria-current', 'step');
    const name = document.createElement('strong');
    name.textContent = step.status;
    const state = document.createElement('span');
    state.textContent = labels[step.state];
    item.append(name, state);
    list.append(item);
  }
  host.append(list);
  if (current === 'Documents needed' || current === 'Closed') {
    const notice = document.createElement('p');
    notice.className = 'progress-notice';
    notice.textContent = current === 'Documents needed'
      ? 'Action needed · Contact admissions for the required documents.'
      : 'Application closed · Contact admissions if you need clarification.';
    host.append(notice);
  }
}
