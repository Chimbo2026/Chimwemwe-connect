(function(root) {
  function nextAction({status, draft, degree, university, nextItem, items}) {
    const statusActions = {
      'Documents needed': ['Contact admissions for the requested documents.', '/student-dashboard#dash-track-form', 'Review application status'],
      'Decision received': ['Contact admissions to confirm your decision and next steps.', '/student-dashboard#dash-track-form', 'Review application status'],
      'Submitted to university': ['Check your status for updates from the university.', '/student-dashboard#dash-track-form', 'Check status'],
      'In review': ['Check your status for updates from admissions.', '/student-dashboard#dash-track-form', 'Check status'],
      'Received': ['Check your status for updates from admissions.', '/student-dashboard#dash-track-form', 'Check status'],
      'Closed': ['Contact admissions if you need clarification about this application.', '/student-dashboard#dash-track-form', 'Review application status']
    };
    if (statusActions[status]) return statusActions[status];
    if (draft) return ['Resume your saved application draft.', '/?apply=1', 'Resume application'];
    if (!degree || !university) return ['Choose your study level and target university to personalize your plan.', '/student-dashboard#dash-plan', 'Set study plan'];
    if (nextItem && items[nextItem]) return ['Prepare ' + items[nextItem][0] + '. ' + items[nextItem][1], '/student-dashboard#dash-checklist', 'Review checklist'];
    return ['Review your university’s requirements before starting an application.', '/?apply=1', 'Start application'];
  }
  const api = {nextAction};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ChimNextAction = api;
})(globalThis);
