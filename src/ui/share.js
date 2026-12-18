(() => {
  const $=id=>document.getElementById(id), data=ChimwemweData.universities;
  const money=n=>n==null?'not published':(globalThis.ChimwemweCurrency?.format(n)||'¥'+Math.round(n).toLocaleString('en-US'));
  const range=r=>!r?'not published':r.min===r.max?money(r.min):money(r.min)+'–'+money(r.max);
  let state={ids:[]};
  try {
    const encoded=new URLSearchParams(location.search).get('state')||'';
    if(encoded.length>4000) throw Error('Invalid state');
    const binary=atob(encoded.replaceAll('-','+').replaceAll('_','/'));
    state=JSON.parse(new TextDecoder().decode(Uint8Array.from(binary,c=>c.charCodeAt(0))));
  } catch {}
  $('intake').textContent=ChimwemweData.siteFacts.intake;
  const selected=Array.isArray(state.ids)?[...new Set(state.ids)].slice(0,3).map(id=>data.find(u=>u.id===id)).filter(Boolean):[];
  const summary=$('summary');
  function renderSummary(){
  summary.replaceChildren();
  if(!selected.length) summary.textContent='No universities selected. Return to the site to create a shortlist.';
  for(const u of selected) {
    const card=document.createElement('article'), title=document.createElement('h2');title.textContent=u.name;card.append(title);
    const costs=document.createElement('p');costs.textContent='Year 1 · Before '+range(u.year1.before)+' · After '+range(u.year1.after);card.append(costs);
    const list=document.createElement('ul');
    for(const [key,label] of [['applicationFee','Application'],['insurance','Insurance'],['residencePermit','Residence permit'],['medicalCheck','Medical check']]) {
      const li=document.createElement('li');li.textContent=label+': '+money(u.extras[key]);list.append(li);
    }
    if(typeof state.program==='string'){
      const normalize=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const program=u.programs.find(p=>{
        const duplicate=u.programs.filter(x=>normalize(x.name)===normalize(p.name)).length>1;
        return normalize(p.name+(duplicate?'-'+p.language:''))===state.program;
      });
      if(program){const p=document.createElement('p');p.textContent='Program · '+program.name;card.append(p);}
    }
    card.append(list);summary.append(card);
  }
  }
  renderSummary();
  document.addEventListener('chim-currency-change',renderSummary);
  const dates=selected.flatMap(u=>(u.batches||[]).map(d=>u.shortName+': '+d));
  const timeline=ChimwemweData.siteFacts.timeline;
  for(const text of [timeline[0]+' · Begin preparing your application.',timeline[1]+' · Review documents and confirmed university windows.',timeline[2]+' · Check admission results.']) {
    const li=document.createElement('li');li.textContent=text;$('steps').append(li);
  }
  const phone=ChimwemweCompany.whatsapp;
  if(/^\d{8,15}$/.test(phone)) {
    const a=document.createElement('a');a.href='https://wa.me/'+phone;a.textContent='WhatsApp Chimwemwe Connect';$('contact').append(a);
  } else $('contact').textContent='WhatsApp contact is not configured.';
  const a=document.createElement('a');a.href=new URL('/',location.href).href;a.textContent=a.href;$('site').append(a);
  $('print').addEventListener('click',()=>window.print());
  window.ChimwemweTrack?.('share_parent_opened',{});
})();
