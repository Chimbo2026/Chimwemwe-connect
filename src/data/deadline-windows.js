// Month precision is deliberate. University notices may omit exact closing days.
(function(root) {
  function windowState(window, today) {
    const month = String(today).slice(0, 7);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return 'unknown';
    if (month < window.startMonth) return 'upcoming';
    if (month > window.endMonth) return 'past';
    return 'current';
  }
  const labels = {upcoming:'Upcoming window', current:'Within listed months', past:'Listed months passed', unknown:'Check notice'};
  const api = {windowState, labels};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ChimDeadlineWindows = api;
})(globalThis);
