(() => {
  const api=ChimwemweFinder, list=ChimwemweData.universities, key='chimwemwe_study_profile_v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
  const save=p=>{try{localStorage.setItem(key,JSON.stringify(p));return true}catch{return false}};
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const money=n=>globalThis.ChimwemweCurrency?.format(n)||'¥'+n.toLocaleString('en-US');
  const range=r=>r?(r.min===r.max?money(r.min):money(r.min)+'–'+money(r.max)):'Not published';
  const link=(label,href)=>{const a=el('a',label,'sf-link');a.href=href;return a};
  function universityCard(u){
    const card=el('article',null,'sf-card');
    card.append(el('h3',u.name),el('p',u.city+' · '+u.field),el('strong',range(api.estimate(u))+(api.estimate(u)?' / year':'')),el('p','Tuition + accommodation before awards and other fees.'));
    if(u.teachingLanguage==='unknown')card.append(el('p','Teaching language needs confirmation.'));
    card.append(link('University details →','/universities/'+u.id));
    return card;
  }
  function programCards(profile){
    const host=el('div',null,'sf-results');
    const matches=api.programs(list,profile).slice(0,6);
    if(!matches.length){host.append(el('p','No named programs match these preferences yet. Try another subject or budget.'));return host}
    for(const {university:u,program:p} of matches){
      const card=el('article',null,'sf-card');
      card.append(el('h3',p.name),el('p',u.name+' · '+u.city),el('p','Language · '+(p.language||'Confirm with university')),link('View university programs →','/universities/'+u.id+'#university-programs'));
      host.append(card);
    }
    return host;
  }
  const form=document.getElementById('study-finder-form');
  if(form){
    const profile=read();
    const field=form.elements.field;
    for(const [value,label] of Object.entries(api.fields))field.add(new Option(label,value));
    for(const name of ['field','budget','language','degree','grade']) if(profile[name])form.elements[name].value=profile[name];
    const results=document.getElementById('study-finder-results'), status=document.getElementById('study-finder-status');
    function current(){return Object.fromEntries(new FormData(form).entries())}
    function render(){
      const p=current(), matches=api.universities(list,p);
      results.replaceChildren();
      if(!matches.length){results.append(el('p','No matches with the available data. Try a higher budget or another subject.'));return}
      for(const u of matches)results.append(universityCard(u));
    }
    form.addEventListener('submit',e=>{e.preventDefault();const p=current();status.textContent=save(p)?'Preferences saved on this device.':'Preferences could not be saved on this device.';render()});
    form.addEventListener('change',render);
    document.addEventListener('chim-currency-change',render);
    render();
  }
  const rec=document.getElementById('dash-recommendations');
  if(rec){
    function render(){
      const p=read();rec.replaceChildren();
      if(!p.field){rec.append(el('p','Choose a subject and budget to see suggested programs.'),link('Set study preferences →','/find-university'));return}
      rec.append(el('p','Based on your saved preferences. Degree and entry requirements must be confirmed with the university.'),programCards(p),link('Edit preferences →','/find-university'));
    }
    render();window.addEventListener('storage',render);
  }
})();
(() => {
 const form=document.getElementById('personal-deadline-form');
 if(!form||!globalThis.ChimwemweFinder)return;
 const output=document.getElementById('deadline-result'), key='chimwemwe_personal_deadline_v1';
 const read=()=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
 function render(){
   const p=read();if(!p||!p.label)return;
   const days=ChimwemweFinder.daysUntil(p.date);
   if(days===null)return;
   form.elements.label.value=p.label;form.elements.date.value=p.date;
   output.textContent=p.label+' · '+(days<0?Math.abs(days)+' days past':days===0?'Due today':days+' days left')+' · '+p.date;
 }
 form.addEventListener('submit',e=>{
   e.preventDefault();const p=Object.fromEntries(new FormData(form));
   if(ChimwemweFinder.daysUntil(p.date)===null)return;
   try{localStorage.setItem(key,JSON.stringify(p));render()}catch{output.textContent='Browser storage is unavailable.'}
 });
 document.getElementById('deadline-clear').addEventListener('click',()=>{
   try{localStorage.removeItem(key)}catch{}
   form.reset();output.textContent='Countdown cleared.';
 });
 render();
})();
