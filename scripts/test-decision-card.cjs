const assert = require('node:assert/strict');
const fs = require('node:fs');
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.dataset = {}; }
  append(...children) { this.children.push(...children); }
}
globalThis.document = { createElement: tag => new Element(tag) };
globalThis.ChimwemweCompany = { publicSupportWhatsApp: '8613123905978' };
(async () => {
  const { renderDecisionCard, decisionOutcomes } = await import('../src/ui/decision-card.js');
  assert.equal(decisionOutcomes.length, 4);
  const card = renderDecisionCard({ decisionOutcome: 'Unsuccessful', decisionMessage: 'private' });
  assert.match(card.children[1].textContent, /Contact Chimwemwe Connect/);
  assert.equal(card.children[2].children[0].textContent, 'View next steps');
  assert.match(card.children[3].href, /^https:\/\/wa\.me\/8613123905978/);
  const rules = fs.readFileSync('firestore.rules', 'utf8');
  const trackingRule = rules.slice(rules.indexOf('function validTracking'), rules.indexOf('function validUpload'));
  assert.ok(!trackingRule.includes('decisionOutcome') && !trackingRule.includes('decisionMessage'));
  assert.match(rules, /match \/applicationDecisions\/\{id\} \{\s*allow read: if isAdmin\(\)/);
  console.log('Private decision storage and public guidance passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
