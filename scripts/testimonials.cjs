// Add only a named student's quote about the named university with written permission, recorded in consentOn.
const entries=require('../src/data/testimonials.json');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderTestimonials(items=entries){
  const valid=items.filter(x=>['name','country','university','program','intake','quote'].every(k=>typeof x[k]==='string'&&x[k].trim()&&!x[k].includes('TODO_OWNER_'))&&/^\d{4}-\d\d-\d\d$/.test(x.consentOn||''));
  if(!valid.length)return '';
  return '<div class="testimonials" aria-label="Student testimonials">'+valid.map(x=>
    '<figure><blockquote>'+escape(x.quote)+'</blockquote><figcaption>'+escape([x.name,x.country,x.university,x.program,x.intake].join(' · '))+'</figcaption>'+
    (typeof x.photo==='string'&&/^\/assets\/[\w./-]+$/.test(x.photo)?'<img loading="lazy" alt="" src="'+escape(x.photo)+'">':'')+'</figure>').join('')+'</div>';
}
module.exports={renderTestimonials};
