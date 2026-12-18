const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const known=v=>typeof v==='string' && v.trim() && !v.startsWith('TODO_OWNER_');
function entry(record) {
  if(!record || !known(record.value) || !known(record.sourceUrl) || !/^https:\/\/[^\s]+$/.test(record.sourceUrl) ||
     !known(record.verifiedOn) || !/^\d{4}-\d{2}-\d{2}$/.test(record.verifiedOn) || Number.isNaN(Date.parse(record.verifiedOn)))
    return '<p class="csca-pending">Being verified</p>';
  return '<p>'+escape(record.value)+'</p><small class="csca-source"><a href="'+escape(record.sourceUrl)+'">Source</a> · Verified '+escape(record.verifiedOn)+'</small>';
}
function renderCsca(data) {
  const section=(id,title,body)=>'<section id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
  return '<div class="csca-page">'+
    section('what','What CSCA is',entry(data.definition))+
    section('who','Who needs it',entry(data.who))+
    section('when','When to sit it',entry(data.timing)+'<h3>Test dates</h3>'+entry(data.dates))+
    section('subjects','What it tests',entry(data.subjects)+'<h3>Scoring</h3>'+entry(data.scoring))+
    section('register','How to register',entry(data.registration)+'<h3>Fees</h3>'+entry(data.fees))+
    section('locations','Where to sit it','<h3>Zambia</h3>'+entry(data.locations.zambia)+'<h3>Malawi</h3>'+entry(data.locations.malawi)+'<h3>Nearest centre</h3>'+entry(data.locations.nearest))+
    section('support','How we help',entry(data.support)+'<p><a href="/services">View admissions services</a></p>')+
    '</div>';
}
module.exports={renderCsca};
