// No cookies or vendor scripts. An owner may later provide ChimwemweAnalyticsAdapter.
(() => {
  const events=new Set(['calculator_completed','calculator_4yr_viewed','university_detail_opened',
    'shortlist_added','whatsapp_shortlist','share_parent_opened','checklist_item_ticked','eligibility_submitted']);
  const ids=new Set((globalThis.ChimwemweData?.universities||[]).map(u=>u.id));
  function safeProps(props={}) {
    const safe={};
    if(ids.has(props.universityId)) safe.universityId=props.universityId;
    if(Number.isInteger(props.count) && props.count>=0 && props.count<=10) safe.count=props.count;
    if(Number.isInteger(props.itemIndex) && props.itemIndex>=0 && props.itemIndex<10) safe.itemIndex=props.itemIndex;
    return safe;
  }
  function track(event,props) {
    if(!events.has(event)) return;
    const safe=safeProps(props);
    if(globalThis.CHIMWEMWE_DEV || ['localhost','127.0.0.1'].includes(location.hostname) || location.protocol==='file:')
      console.info('[Chimwemwe]',event,safe);
    try { if(typeof globalThis.ChimwemweAnalyticsAdapter==='function') globalThis.ChimwemweAnalyticsAdapter(event,safe); } catch {}
  }
  globalThis.ChimwemweTrack=track;
  const universityId=key=>(globalThis.ChimwemweData?.universities||[]).find(u=>u.key===key)?.id;
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.matches('.compare-check') && el.checked) track('shortlist_added',{universityId:universityId(el.closest('[data-offer-row]')?.dataset.id)});
    if(el.matches('#calc-university,#calc-tier,#calc-living,#calc-months,#offer-currency') && document.querySelector('#calc-tier')?.options.length)
      track('calculator_completed',{universityId:universityId(document.querySelector('#calc-university').value)});
    if(el.matches('#checklist input[type="checkbox"]') && el.checked)
      track('checklist_item_ticked',{itemIndex:[...document.querySelectorAll('#checklist input[type="checkbox"]')].indexOf(el)});
  });
  document.addEventListener('toggle',e=>{
    if(!e.target.open) return;
    const card=e.target.closest('.offer-card');
    if(card) track('university_detail_opened',{universityId:universityId(card.id.replace(/^offer-/,''))});
    else if(e.target.closest('.university-card')) {
      const href=e.target.querySelector('a[href^="/universities/"]')?.getAttribute('href');
      track('university_detail_opened',{universityId:href?.split('/').pop()});
    }
  },true);
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-university-handoff]');
    if(link) track('whatsapp_shortlist',{universityId:link.dataset.universityHandoff});
  });
  const page=document.querySelector('[data-university-page]');
  if(page) track('university_detail_opened',{universityId:page.dataset.universityPage});
})();
