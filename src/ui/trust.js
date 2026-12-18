(() => {
  const c=ChimwemweCompany;
  const known=v=>typeof v==='string' && v.trim() && !v.startsWith('TODO_OWNER_');
  const phone=/^\d{8,15}$/.test(c.whatsapp)?c.whatsapp:'';
  const identity=()=>{
    const block=document.createElement('div');block.className='identity-block';
    const rows=[['Legal entity',c.legalName],['Registration',c.registrationNumber],['Hangzhou address',c.hangzhouAddress],
      ['Contact', [c.contactName,c.contactRole].filter(known).join(' · ')],['WhatsApp',phone?'+'+phone:''],['Email',c.email],['Who we are',c.whoWeAre]];
    for(const [label,value] of rows) if(known(value)) {
      const p=document.createElement('p');p.textContent=label+' · '+value;block.append(p);
    }
    return block;
  };
  for(const host of document.querySelectorAll('[data-identity]')) {
    const block=identity();if(block.childElementCount) host.append(block);
  }
  for(const host of document.querySelectorAll('[data-pricing]')) {
    const p=document.createElement('p');p.className='pricing-state';
    const price=c.pricing;
    if(price.type==='flat' && typeof price.amount==='number' && price.amount>=0) p.textContent='Guided support fee · ¥'+price.amount.toLocaleString('en-US');
    else if(price.type==='tiered' && Array.isArray(price.bands) && price.bands.length && price.bands.every(b=>known(b.label)&&typeof b.amount==='number'&&b.amount>=0))
      p.textContent='Guided support fees · '+price.bands.map(b=>b.label+' ¥'+b.amount.toLocaleString('en-US')).join(' · ');
    else if(price.type==='on-admission') p.textContent='Free counselling, fee payable on admission';
    else p.textContent='Pricing on request — ask us on WhatsApp';
    host.append(p);
    if(phone) {const a=document.createElement('a');a.href='https://wa.me/'+phone;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Ask on WhatsApp';host.append(a)}
  }
  for(const el of document.querySelectorAll('[data-whatsapp]')) {
    if(!phone) {el.hidden=true;continue}
    el.href='https://wa.me/'+phone;
    if(el.hasAttribute('data-phone-label')) el.textContent='WhatsApp: +'+phone;
  }
  window.chimwemweWhatsAppUrl=message=>phone?'https://wa.me/'+phone+'?text='+encodeURIComponent(message):'';
})();
