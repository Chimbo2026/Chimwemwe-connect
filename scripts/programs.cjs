const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function programEntries(u){
  const used=new Set();
  return u.programs.map(p=>{
    const duplicate=u.programs.filter(x=>slug(x.name)===slug(p.name)).length>1;
    const id=slug(p.name+(duplicate?'-'+p.language:''));
    if(!id||used.has(id))throw Error('Duplicate or empty program slug: '+u.id+' '+p.name);
    used.add(id);
    return {...p,slug:id};
  });
}
function renderPrograms(u){
  return '<ul class="program-list">'+programEntries(u).map(p=>{
    const path='/universities/'+u.id+'?program='+p.slug+'#program-'+p.slug;
    const state=Buffer.from(JSON.stringify({ids:[u.id],program:p.slug})).toString('base64url');
    const message=u.name+' — '+p.name+'\nhttps://chimwemwe-connect-e9ac7.web.app'+path;
    return '<li id="program-'+p.slug+'" data-program="'+p.slug+'"><strong>'+escape(p.name)+'</strong><p>Teaching language · '+escape(p.language||'Confirm with university')+' · Tuition · '+(p.tuitionCny!=null?'¥'+Number(p.tuitionCny).toLocaleString('en-US'):'Confirm with university')+'</p>'+
      '<a href="'+escape(path)+'">Link to program</a> · <a href="/share?state='+state+'">Parent summary</a> · <a href="https://wa.me/?text='+escape(encodeURIComponent(message))+'" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a></li>';
  }).join('')+'</ul>';
}
module.exports={slug,programEntries,renderPrograms};
