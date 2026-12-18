// Use the existing menu handler on pages that contain the application dialogs.
document.documentElement.classList.add('shell-js');
if (!document.getElementById('apply-dialog')) {
  const menu=document.querySelector('.site-shell-header .menu-button');
  const links=document.getElementById('navlinks');
  menu?.addEventListener('click',()=>{
    const open=menu.getAttribute('aria-expanded')==='true';
    menu.setAttribute('aria-expanded',String(!open));
    links.classList.toggle('open',!open);
  });
  links?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
    menu.setAttribute('aria-expanded','false'); links.classList.remove('open');
  }));
} else if (new URLSearchParams(location.search).get('upload')==='1') {
  window.addEventListener('load',()=>document.querySelector('.js-upload-open')?.click());
}

const announcement=document.querySelector('[data-announcement]');
const announcementData=document.getElementById('announcement-data');
if(announcement && announcementData){
  const today=new Date().toISOString().slice(0,10);
  const entry=JSON.parse(announcementData.textContent).filter(x=>x.startsOn<=today&&today<=x.endsOn)
    .sort((a,b)=>b.priority-a.priority)[0];
  if(entry){
    const key='chim-announcement:'+entry.text;
    let dismissed=false;
    try { dismissed=localStorage.getItem(key)==='1'; } catch {}
    if(!dismissed){
      const link=document.createElement('a');
      link.href=entry.href; link.textContent=entry.text;
      announcement.querySelector('[data-announcement-text]').replaceChildren(link);
      const close=announcement.querySelector('[data-announcement-dismiss]');
      close.hidden=false;
      close.addEventListener('click',()=>{
        announcement.querySelector('[data-announcement-text]').textContent='YOUR NEXT CHAPTER STARTS IN CHINA';
        close.hidden=true;
        try { localStorage.setItem(key,'1'); } catch {}
      });
    }
  }
}

// Use the browser's history so returning visitors retain their previous position.
// The link remains a working home link when history or JavaScript is unavailable.
document.querySelector('[data-shell-back]')?.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
  if((location.pathname==='/'||location.pathname==='/index.html') && window.history.length<=1){
    event.preventDefault();
    window.scrollTo({top:0,behavior:'smooth'});
  } else if(window.history.length>1){
    event.preventDefault();
    window.history.back();
  }
});
