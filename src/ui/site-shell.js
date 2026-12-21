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


// Close the menu on navigation and when a page is restored from cache.
function closeShellMenu() {
  const menu = document.querySelector('.site-shell-header .menu-button');
  const links = document.getElementById('navlinks');
  menu?.setAttribute('aria-expanded', 'false');
  links?.classList.remove('open');
}
const navigationKey = 'chim-navigation-pending';
function readPending() {
  try { return JSON.parse(sessionStorage.getItem(navigationKey) || 'null'); } catch { return null; }
}
function clearPending() {
  try { sessionStorage.removeItem(navigationKey); } catch {}
}
function pageAddress(url) {
  return url.origin + (url.pathname.replace(/\/$/, '') || '/') + url.search + url.hash;
}
// Record only ordinary same-tab navigation. New tabs and direct visits use
// the Back link's explicit fallback destination.
let pageDepth = history.state?.chimDepth || 0;
let pageFrom = history.state?.chimFrom;
const pending = readPending();
const navigationType = performance.getEntriesByType('navigation')[0]?.type;
if (pending && Date.now() - pending.time < 30000 && navigationType === 'navigate' &&
    pageAddress(new URL(pending.to)) === pageAddress(new URL(location.href))) {
  try {
    pageFrom = pending.from; pageDepth = 0;
    history.replaceState({...history.state, chimFrom:pageFrom, chimDepth:0}, '');
  } catch {}
}
clearPending();
document.addEventListener('click', event => {
  const link = event.target.closest?.('a[href]');
  if (!link) return;
  closeShellMenu();
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey || link.hasAttribute('download') ||
      (link.target && link.target !== '_self') || link.matches('[data-shell-back]')) return;
  const to = new URL(link.href, location.href);
  if (to.origin !== location.origin || to.pathname === location.pathname) return;
  try { sessionStorage.setItem(navigationKey, JSON.stringify({from:location.href,to:to.href,time:Date.now()})); } catch {}
});
window.addEventListener('pagehide', closeShellMenu);
window.addEventListener('pageshow', closeShellMenu);
window.addEventListener('popstate', () => {
  closeShellMenu();
  if (history.state && 'chimDepth' in history.state) {
    pageDepth = history.state.chimDepth;
    pageFrom = history.state.chimFrom;
  }
});
window.addEventListener('hashchange', () => {
  if (!pageFrom || history.state?.chimDepth != null) return;
  pageDepth += 1;
  try { history.replaceState({...history.state, chimFrom:pageFrom, chimDepth:pageDepth}, ''); } catch {}
});

document.querySelectorAll('[data-shell-back]').forEach(back => back.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  closeShellMenu();
  let from;
  try { from = new URL(history.state?.chimFrom); } catch {}
  if (from?.origin === location.origin && history.length > 1) {
    history.go(-((history.state?.chimDepth || 0) + 1));
    return;
  }
  // A page opened directly or in a new tab has no recorded site history.
  location.replace(event.currentTarget.href);
}));
