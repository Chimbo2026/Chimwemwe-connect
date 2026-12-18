for(const el of document.querySelectorAll('[data-payment]')) {
  const value=ChimwemweCompany.payments[el.dataset.payment];
  el.textContent=value && !value.startsWith('TODO_OWNER_') ? value : 'Details are being confirmed. Request written instructions from the university before sending money.';
};
