// Owner-supplied business information. Replace placeholders only with verified details.
const CHIMWEMWE_COMPANY = {
  legalName: 'TODO_OWNER_LEGAL_NAME',
  registrationNumber: 'TODO_OWNER_REGISTRATION_NUMBER',
  hangzhouAddress: 'TODO_OWNER_HANGZHOU_ADDRESS',
  contactName: 'TODO_OWNER_CONTACT_NAME',
  contactRole: 'TODO_OWNER_CONTACT_ROLE',
  // Handoff buttons stay hidden until a verified international number is supplied.
  whatsapp: 'TODO_OWNER_WHATSAPP_NUMBER',
  // Public support number already used on the site's 404 page.
  publicSupportWhatsApp: '8613123905978',
  email: 'TODO_OWNER_EMAIL',
  whoWeAre: 'TODO_OWNER_WHO_WE_ARE'
  // Pricing is maintained in src/data/pricing.json.

};
if (typeof globalThis !== 'undefined') globalThis.ChimwemweCompany = CHIMWEMWE_COMPANY;
if (typeof module !== 'undefined' && module.exports) module.exports = CHIMWEMWE_COMPANY;
