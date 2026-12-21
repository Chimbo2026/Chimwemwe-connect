(() => {
  const model = globalThis.ChimDeadlineWindows;
  if (!model) return;
  const now = new Date();
  const month = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0');
  for (const el of document.querySelectorAll('[data-start-month][data-end-month]')) {
    const state = model.windowState({startMonth:el.dataset.startMonth,endMonth:el.dataset.endMonth}, month);
    el.textContent = model.labels[state];
    el.dataset.state = state;
  }
})();
