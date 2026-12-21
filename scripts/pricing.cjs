const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=v=>typeof v==='string' && v.trim() && !v.startsWith('TODO_OWNER_');
const amount=v=>typeof v==='number' && Number.isFinite(v) && v>=0;
function source(record) {
  if(!record || !text(record.sourceUrl) || !/^https:\/\/[^\s]+$/.test(record.sourceUrl) ||
     !text(record.verifiedOn) || !/^\d{4}-\d{2}-\d{2}$/.test(record.verifiedOn) ||
     Number.isNaN(Date.parse(record.verifiedOn))) return '';
  return '<small class="pricing-source"><a href="'+escape(record.sourceUrl)+'">Source</a> · Verified '+escape(record.verifiedOn)+'</small>';
}
function verified(record,valid) { return !!source(record) && valid(record.value); }
function list(record,empty) {
  if(!verified(record,v=>Array.isArray(v)&&v.length>0&&v.every(text))) return '<p class="pricing-pending">'+escape(empty)+'</p>';
  return '<ul>'+record.value.map(v=>'<li>'+escape(v)+'</li>').join('')+'</ul>'+source(record);
}
function paragraph(record,empty) {
  return verified(record,text)?'<p>'+escape(record.value)+'</p>'+source(record):'<p class="pricing-pending">'+escape(empty)+'</p>';
}
function money(value) { return '¥'+value.toLocaleString('en-US'); }
function renderPricing(config,company={}) {
  const model=['flat','tiered','onAdmission'].includes(config.model) && source(config.modelSource)?config.model:'request';
  const phone=/^\d{8,15}$/.test(company.whatsapp||'')?company.whatsapp:'';
  let payment='', includes=null, tiersReady=false;
  if(model==='flat') {
    payment=verified(config.flat.amountCny,amount)?'<p class="pricing-fee">Flat fee · '+money(config.flat.amountCny.value)+'</p>'+source(config.flat.amountCny):'<p class="pricing-pending">Flat fee awaiting confirmation.</p>';
    includes=config.flat.includes;
  } else if(model==='tiered') {
    const tiers=config.tiered.tiers;
    const valid=v=>Array.isArray(v)&&v.length>0&&v.every(t=>t&&text(t.label)&&text(t.priceRange)&&Array.isArray(t.includes)&&t.includes.every(text));
    if(verified(tiers,valid)) {
      payment='<ul class="pricing-tiers">'+tiers.value.map(t=>'<li><strong>'+escape(t.label)+'</strong> · '+escape(t.priceRange)+'<ul>'+t.includes.map(v=>'<li>'+escape(v)+'</li>').join('')+'</ul></li>').join('')+'</ul>'+source(tiers);
      includes=tiers; tiersReady=true;
    } else payment='<p class="pricing-pending">Pricing bands awaiting confirmation.</p>';
  } else if(model==='onAdmission') {
    const a=config.onAdmission;
    payment=(verified(a.freeUntil,text)?'<p>Free until · '+escape(a.freeUntil.value)+'</p>'+source(a.freeUntil):'<p class="pricing-pending">Free period awaiting confirmation.</p>')+
      (verified(a.feeCny,amount)?'<p class="pricing-fee">Fee on admission · '+money(a.feeCny.value)+'</p>'+source(a.feeCny):'<p class="pricing-pending">Admission fee awaiting confirmation.</p>');
    includes=a.includes;
  } else {
    payment='<div class="pricing-request"><strong>Pricing on request — ask us on WhatsApp</strong>'+
      (phone?'<a class="pricing-contact" href="https://wa.me/'+phone+'" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>':
      '<p class="pricing-pending">WhatsApp contact is awaiting confirmation.</p>')+'</div>';
  }
  const coverage=model==='tiered'&&tiersReady?'<p>Coverage is listed with each pricing band above.</p>':
    list(includes,'Included services are awaiting confirmation.');
  return '<div class="pricing-page">'+
    '<section><h2>What we do</h2>'+paragraph(config.serviceScope,'Service description is awaiting owner confirmation.')+'</section>'+
    '<section><h2>What you pay and when</h2>'+payment+paragraph(config.paymentTiming,'Payment timing is awaiting confirmation.')+
      (model==='request'?'':source(config.modelSource))+'</section>'+
    '<section><h2>What is included</h2>'+coverage+'</section>'+
    '<section><h2>What is not included</h2>'+list(config.excluded,'Tuition, visa fees and flights are awaiting confirmation of exclusions.')+'</section>'+
    '<section><h2>University payments</h2><p>Pay university fees directly through the university’s verified payment channels.</p>'+
      '<p><a href="/payments">View university payment guidance</a></p></section></div>';
}
module.exports={renderPricing};
