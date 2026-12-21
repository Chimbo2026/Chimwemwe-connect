export const decisionOutcomes = ['Offer received', 'Conditional offer', 'Waitlisted', 'Unsuccessful'];

// Public tracking shows general guidance only. Outcomes and notes stay in the admin collection.
export function renderDecisionCard() {
  const card = document.createElement('section');
  card.className = 'decision-card';
  const title = document.createElement('strong');
  title.textContent = 'Decision received';
  const subtitle = document.createElement('p');
  subtitle.textContent = 'Your university has issued a decision. Contact Chimwemwe Connect to review your outcome and next steps.';
  card.append(title, subtitle);
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'View next steps';
  const guidance = document.createElement('p');
  guidance.textContent = 'Ask admissions to review your decision with you and confirm any deadlines or conditions with the university.';
  details.append(summary, guidance);
  card.append(details);
  const company = globalThis.ChimwemweCompany;
  const phone = [company?.whatsapp, company?.publicSupportWhatsApp].find(value => /^\d{8,15}$/.test(value || ''));
  if (phone) {
    const contact = document.createElement('a');
    contact.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent('Hi Chimwemwe Connect, I would like help understanding my university decision and next steps.');
    contact.target = '_blank';
    contact.rel = 'noopener noreferrer';
    contact.textContent = 'Contact us on WhatsApp ↗';
    card.append(contact);
  }
  return card;
}
