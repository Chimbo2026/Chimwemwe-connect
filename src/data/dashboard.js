// Suggested preparation items. The university decides which documents are required.
(function(root) {
  const items = {
    passport: ['Passport', 'Check validity and the university’s copy requirements.'],
    academic: ['Certificates and transcripts', 'Prepare your latest academic records and check translation or certification rules.'],
    language: ['Language evidence', 'Confirm accepted tests, scores or exemptions for your program.'],
    statement: ['Personal statement or study plan', 'Explain your study goals. Check the required format and length.'],
    cv: ['CV or resume', 'Summarize your education and relevant experience.'],
    references: ['Academic references', 'Check how many references are requested and how referees should submit them.'],
    proposal: ['Research proposal', 'Check the department’s proposal format and supervisor requirements.'],
    supervisor: ['Supervisor guidance', 'Check whether your program requires supervisor consent before applying.'],
    medical: ['Medical examination form', 'Confirm the required form and validity period before booking an examination.'],
    criminal: ['Non-criminal record', 'Check the issuing date and certification rules before requesting it.'],
    video: ['Introduction video', 'Prepare a video only if the program requests one.']
  };
  const base = ['passport','academic','language','statement'];
  const optional = ['medical','criminal','video'];
  function suggested(degree, language) {
    const list = [...base];
    if (degree === 'Master’s' || degree === 'PhD') list.push('cv','references','proposal','supervisor');
    return list;
  }
  function progress(ids, checked) {
    const unique = [...new Set(ids)];
    const count = unique.filter(id => checked.includes(id)).length;
    return {count, total:unique.length, percent:unique.length ? Math.round(count * 100 / unique.length) : 0};
  }
  const api = {items, optional, suggested, progress};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ChimwemweDashboardData = api;
})(globalThis);
