const entries=require('../src/data/announcements.json');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function selectAnnouncement(items,day){
  return items.filter(x=>x.startsOn<=day&&day<=x.endsOn).sort((a,b)=>b.priority-a.priority)[0]||null;
}
function announcementMarkup(){
  // Future entries need verified sources, dates and an internal destination.
  const json=JSON.stringify(entries).replace(/</g,'\\u003c');
  return '<span class="shell-announcement" data-announcement><span data-announcement-text>YOUR NEXT CHAPTER STARTS IN CHINA</span><button type="button" data-announcement-dismiss hidden aria-label="Dismiss announcement">×</button></span><script type="application/json" id="announcement-data">'+json+'</script>';
}
module.exports={selectAnnouncement,announcementMarkup};
