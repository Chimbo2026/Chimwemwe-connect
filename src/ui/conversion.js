(() => {
  const $ = id => document.getElementById(id);
  const data = ChimwemweData.universities;
  const site = ChimwemweData.siteFacts;
  const company = ChimwemweCompany;
  const money = n => n == null ? 'not published' : (globalThis.ChimwemweCurrency?.format(n)||'¥'+Math.round(n).toLocaleString('en-US'));
  const range = r => !r ? 'not published' : r.min === r.max ? money(r.min) : money(r.min) + '–' + money(r.max);
  const selected = () => getShortlistedRows().map(row => data.find(u => u.key === row.dataset.id)).filter(Boolean);
  const phone = /^\d{8,15}$/.test(company.whatsapp) ? company.whatsapp : '';
  const track = (event, props) => window.ChimwemweTrack?.(event, props);
  const language = () => $('major-lang-filter').value;
  const field = () => $('match-field').selectedOptions[0].textContent;
  const budget = () => $('match-budget').value === 'any' ? 'any' : $('match-budget').value;
  const handoffState = () => ({ ids:selected().map(u=>u.id), field:field(), budget:budget(), language:language() });
  const encode = value => {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    return btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  };
  const shareUrl = state => new URL('/share?state=' + encode(state), location.href).href;
  function whatsapp(state) {
    const unis = state.ids.map(id => data.find(u=>u.id===id)).filter(Boolean);
    const best = unis.map(u=>u.year1.after).filter(Boolean).sort((a,b)=>a.min-b.min)[0];
    const message = 'Hi Chimwemwe Connect — I\'m looking at the ' + site.intake + ' intake.\nUniversities: ' +
      (unis.map(u=>u.name).join(', ') || 'Not selected') + '\nField: ' + state.field + ' · Budget: ' +
      (state.budget === 'any' ? 'Any' : money(Number(state.budget))) + '/year · Language: ' + state.language +
      '\nBest year-1 estimate from your site: ' + range(best) + '\nCould you check my eligibility?';
    track('whatsapp_shortlist', {});
    window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
  }
  function button(text, action, secondary=true) {
    const b=document.createElement('button');b.type='button';b.className='button'+(secondary?' secondary':'');b.textContent=text;
    b.addEventListener('click',action);return b;
  }
  function actions(host, allowShare) {
    const group=document.createElement('div');group.className='docs-cta-row';
    if(phone) group.append(button('Send my shortlist to a counsellor',()=>whatsapp(handoffState())));
    if(allowShare) group.append(button('Share with my parents',()=>{location.href=shareUrl(handoffState())}));
    host.append(group);
  }
  const shortlistHost = document.querySelector('.offer-shortlist');
  const shortlistActions=document.createElement('div');shortlistActions.id='shortlist-handoff';shortlistHost.after(shortlistActions);actions(shortlistActions,true);
  const calcSummary=$('calc-total').closest('.calc-summary');
  const controls=document.createElement('div');controls.className='calc-actions';
  const year1=button('Year 1',()=>showYear(1)), year4=button('Years 1–4',()=>showYear(4));
  controls.append(year1,year4);calcSummary.prepend(controls);
  const four=document.createElement('div');four.hidden=true;four.className='four-year-view';calcSummary.append(four);
  function showYear(year) {
    four.hidden=year!==4;
    year1.setAttribute('aria-pressed',String(year===1));year4.setAttribute('aria-pressed',String(year===4));
    for(const el of calcSummary.querySelectorAll('#calc-summary-label,#calc-total,.calc-breakdown')) el.hidden=year===4;
    if(year===4) { updateFour();track('calculator_4yr_viewed',{}); }
  }
  function updateFour() {
    if(four.hidden) return;
    const u=data.find(x=>x.key===$('calc-university').value);
    const tier=u?.calculator[Number($('calc-tier').value)||0];
    if(!tier) return;
    const first=tier.tuition+tier.dorm;
    const full=tier.listTuition+tier.listDorm;
    const renewed=first*4, notRenewed=first+full*3;
    four.replaceChildren();
    const note=document.createElement('p');note.textContent='Tuition and room only. Years 2–4 are held flat; tuition may rise. Fees and living costs are excluded.';
    const grid=document.createElement('div');grid.className='four-year-grid';
    for(const [label,value] of [['Award renewed each year',renewed],['Award not renewed after year 1',notRenewed]]) {
      const card=document.createElement('div');const title=document.createElement('strong');title.textContent=label;
      const total=document.createElement('p');total.textContent=money(value);card.append(title,total);grid.append(card);
    }
    const delta=document.createElement('strong');delta.textContent='Difference: '+money(notRenewed-renewed);
    four.append(note,grid,delta);
  }
  for(const id of ['calc-university','calc-tier','calc-living','calc-months']) $(id).addEventListener('change',updateFour);
  document.addEventListener('chim-currency-change',updateFour);
  const calcActions=document.createElement('div');calcSummary.append(calcActions);actions(calcActions,false);
  showYear(1);
  const section=document.createElement('section');section.className='calc-card';section.id='eligibility';
  section.innerHTML='<h3>Eligibility review</h3><p>Enter your academic and language bands. Universities without verified thresholds require review.</p><form id="eligibility-form" class="calc-inputs"><label>Academic average<select name="average"><option value="50">50–59</option><option value="60">60–69</option><option value="70">70–79</option><option value="80">80+</option></select></label><label>English level<select name="english"><option value="none:0">None</option><option value="ielts:4">IELTS 4–4.5</option><option value="ielts:5">IELTS 5–5.5</option><option value="ielts:6">IELTS 6–6.5</option><option value="ielts:7">IELTS 7+</option><option value="toefl:0">TOEFL 0–59</option><option value="toefl:60">TOEFL 60–79</option><option value="toefl:80">TOEFL 80–99</option><option value="toefl:100">TOEFL 100+</option></select></label><label>Chinese level<select name="hsk"></select></label><button class="button" type="submit">Review eligibility</button></form><div id="eligibility-results" aria-live="polite"></div>';
  document.querySelector('.calc-card').after(section);
  const form=section.querySelector('form');
  for(let n=0;n<=6;n++){const opt=document.createElement('option');opt.value=n;opt.textContent='HSK '+n;form.elements.hsk.append(opt)}
  form.addEventListener('submit',e=>{
    e.preventDefault();const f=new FormData(form), [englishType,englishMin]=f.get('english').split(':');
    const input={averageMin:Number(f.get('average')),englishType,englishMin:Number(englishMin),hsk:Number(f.get('hsk'))};
    const result=$('eligibility-results');result.replaceChildren();
    for(const u of data) {
      const state=ChimwemweEligibility.evaluateEligibility(u.id,input);
      const p=document.createElement('p');p.textContent=u.name+' · '+state+(state==='needs review'?' — Send us your grades and we\'ll tell you honestly.':'');result.append(p);
    }
    track('eligibility_submitted',{});
  });
})();
