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
  for(const el of document.querySelectorAll('[data-whatsapp]')) {
    if(!phone) {el.hidden=true;continue}
    el.href='https://wa.me/'+phone;
    if(el.hasAttribute('data-phone-label')) el.textContent='WhatsApp: +'+phone;
  }
  window.chimwemweWhatsAppUrl=message=>phone?'https://wa.me/'+phone+'?text='+encodeURIComponent(message):'';
})();
