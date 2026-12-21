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


// Close the menu before leaving and when restoring a page from the back/forward cache.
function closeShellMenu() {
  const menu = document.querySelector('.site-shell-header .menu-button');
  const links = document.getElementById('navlinks');
  menu?.setAttribute('aria-expanded', 'false');
  links?.classList.remove('open');
}
document.addEventListener('click', event => {
  if (event.target.closest('a[href]')) closeShellMenu();
}, true);
window.addEventListener('pagehide', closeShellMenu);
window.addEventListener('pageshow', closeShellMenu);

function sameSiteReferrer() {
  try {
    const ref = new URL(document.referrer);
    return ref.origin === location.origin && ref.href !== location.href ? ref : null;
  } catch { return null; }
}
function fallbackBackPath(path) {
  if (path.startsWith('/universities/')) return '/offers#university-cost-cards';
  if (path === '/student-stories') return '/';
  return '/';
}
document.querySelector('[data-shell-back]')?.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  closeShellMenu();
  // Native history restores the originating section and scroll position.
  if (sameSiteReferrer() && history.length > 1) {
    history.back();
    return;
  }
  location.replace(fallbackBackPath(location.pathname));
});
