const assert=require('node:assert/strict');
const {renderTestimonials}=require('./testimonials.cjs');
assert.equal(renderTestimonials(),'');
assert.equal(renderTestimonials([{name:'Test'}]),'');
const html=renderTestimonials([{name:'Test',country:'Test',university:'Test',program:'Test',intake:'Test',quote:'<test>',consentOn:'2026-01-01'}]);
assert.ok(html.includes('&lt;test&gt;')&&html.includes('figcaption'));
console.log('Consent-gated testimonials passed');
