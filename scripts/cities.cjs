const cities=require('../src/data/cities.json');
const {universities,siteFacts}=require('../src/data/universities.js');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function verified(r){
  return r&&typeof r.value==='string'&&!r.value.startsWith('TODO_OWNER_')&&
    /^https:\/\//.test(r.sourceUrl)&&/^\d{4}-\d\d-\d\d$/.test(r.verifiedOn)&&!Number.isNaN(Date.parse(r.verifiedOn));
}
function panel(r){
  return verified(r)?'<p>'+escape(r.value)+'</p><small><a href="'+escape(r.sourceUrl)+'">Source</a> · Verified '+escape(r.verifiedOn)+'</small>':
    '<p class="city-pending">Being verified</p>';
}
function renderCity(id){
  const c=cities[id]; if(!c)throw Error('Unknown city '+id);
  const list=universities.filter(u=>u.city===c.name||u.city.endsWith(', '+c.name));
  const cost=siteFacts.cityCosts[id==='hangzhou'?0:1];
  const section=(title,body)=>'<section><h2>'+title+'</h2>'+body+'</section>';
  return section('Universities we cover','<ul>'+list.map(u=>'<li><a href="/universities/'+escape(u.id)+'">'+escape(u.name)+'</a> · <a href="'+escape(u.sourceUrl)+'">University source</a> · Verified '+escape(u.verifiedOn)+'</li>').join('')+'</ul>')+
    section('Monthly living budget','<p>Existing site planning estimate · ¥'+cost[4].toLocaleString('en-US')+'–'+cost[5].toLocaleString('en-US')+' per month.</p><p>Confirm current costs locally.</p><small>Source · Existing <a href="/living-costs">living-cost guidance</a></small>')+
    section('Accommodation types',panel(c.accommodation))+
    section('Climate month by month',panel(c.climate))+
    section('Getting there','<h3>Airport</h3>'+panel(c.airport)+'<h3>From Lusaka</h3>'+panel(c.lusaka)+'<h3>From Lilongwe</h3>'+panel(c.lilongwe))+
    section('What students do',panel(c.activities))+
    section('Visit before enrolling',panel(c.visits))+
    '<p><a href="/cities/'+(id==='hangzhou'?'nanjing':'hangzhou')+'.html">Explore '+(id==='hangzhou'?'Nanjing':'Hangzhou')+'</a></p>';
}
module.exports={renderCity,verified};
