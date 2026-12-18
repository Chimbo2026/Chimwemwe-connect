(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ChimTimeline = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  const statuses = ['Received', 'In review', 'Documents needed', 'Submitted to university', 'Decision received', 'Closed'];
  const guidance = {
    'Received': 'Your enquiry has been received. Keep your reference safe.',
    'In review': 'Your application is being reviewed.',
    'Documents needed': 'Additional documents are needed. Contact admissions for the details.',
    'Submitted to university': 'Your application has been sent to the university.',
    'Decision received': 'A decision has been recorded. Contact admissions for the outcome and next steps.',
    'Closed': 'This application is closed. Contact admissions if you need clarification.'
  };
  function events(history, current, updatedAt) {
    const result = (Array.isArray(history) ? history : []).filter(e => e && statuses.includes(e.status))
      .map(e => ({ status: e.status, at: e.at })).slice(-30);
    if (statuses.includes(current) && result.at(-1)?.status !== current) result.push({ status: current, at: updatedAt });
    return result;
  }
  return { statuses, guidance, events };
});
