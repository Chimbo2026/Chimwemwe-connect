const entries = require('../src/data/deadline-windows.json');
const {universities} = require('../src/data/universities.js');
const esc = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function deadlineCards(key) {
  const matches = entries.filter(e=>!key || e.university===key);
  if (!matches.length) return '<p>Dates for this intake are not listed here. Check the university’s official notice.</p>';
  return '<div class="deadline-cards">'+matches.map(e=>{
    const u=universities.find(x=>x.key===e.university);
    if (!u) throw Error('Unknown deadline university');
    return '<article class="deadline-card"><h3><a href="/universities/'+esc(u.id)+'">'+esc(u.name)+'</a></h3><p>'+esc(e.intake)+'</p><ul>'+
      e.windows.map(w=>'<li><strong>'+esc(w.label)+'</strong> · '+esc(w.display)+' <span class="window-state" data-start-month="'+esc(w.startMonth)+'" data-end-month="'+esc(w.endMonth)+'">Listed window</span></li>').join('')+
      '</ul><p>Exact closing days may differ. Confirm the current notice before applying.</p><small>Checked '+esc(e.verifiedOn)+' · <a href="'+esc(e.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Official notice ↗</a></small></article>';
  }).join('')+'</div>';
}
const assets='<link rel="stylesheet" href="/src/ui/deadline-windows.css"><script defer src="/src/data/deadline-windows.js"></script><script defer src="/src/ui/deadline-windows.js"></script>';
module.exports={deadlineCards,assets};
