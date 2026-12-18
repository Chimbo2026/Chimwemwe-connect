// Add verified thresholds only. Keys are university IDs from universities.js.
// Schema per ID:
// {
//   realistic: { averageMin, ieltsMin?, toeflMin?, hskMin? },
//   stretch:   { averageMin, ieltsMin?, toeflMin?, hskMin? },
//   sourceUrl: 'official admissions notice'
// }
// Language requirements must reflect the chosen program. Empty config means review.
const ELIGIBILITY = {};
function evaluateEligibility(id, input, config = ELIGIBILITY) {
  const rule = config[id];
  if (!rule || !rule.sourceUrl || !rule.realistic || !rule.stretch) return 'needs review';
  const meets = r => {
    if (input.averageMin < r.averageMin) return false;
    if (r.ieltsMin != null && (input.englishType !== 'ielts' || input.englishMin < r.ieltsMin)) return false;
    if (r.toeflMin != null && (input.englishType !== 'toefl' || input.englishMin < r.toeflMin)) return false;
    if (r.hskMin != null && input.hsk < r.hskMin) return false;
    return true;
  };
  return meets(rule.realistic) ? 'realistic' : meets(rule.stretch) ? 'stretch' : 'unlikely';
}
if (typeof globalThis !== 'undefined') globalThis.ChimwemweEligibility = { evaluateEligibility };
if (typeof module !== 'undefined' && module.exports) module.exports = { evaluateEligibility };
