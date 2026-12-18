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

// Remember the page a visitor left, including its section and scroll position.
// Hosting may redirect /page.html to /page and /index.html to /.
const pageKey = url => url.origin + url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/$/, '') + url.search;
const storageKey = 'chim-navigation-return';
function readReturn() {
  try { return JSON.parse(sessionStorage.getItem(storageKey) || 'null'); } catch { return null; }
}
function saveReturn(value) {
  try { sessionStorage.setItem(storageKey, JSON.stringify(value)); } catch {}
}
function localUrl(value) {
  try {
    const url = new URL(value, location.href);
    return url.origin === location.origin && /^https?:$/.test(url.protocol) ? url : null;
  } catch { return null; }
}
const pendingReturn = readReturn();
let returnTarget = history.state?.chimReturn || null;
if (!returnTarget && pendingReturn && pendingReturn.to === pageKey(new URL(location.href))) {
  returnTarget = pendingReturn.from;
  saveReturn(null);
}
if (!returnTarget && document.referrer) {
  const ref = localUrl(document.referrer);
  if (ref && pageKey(ref) !== pageKey(new URL(location.href))) returnTarget = ref.href;
}
if (returnTarget && localUrl(returnTarget)) {
  try { history.replaceState({ ...history.state, chimReturn: returnTarget }, ''); } catch {}
}
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('data-shell-back') || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
  const destination = localUrl(link.href);
  if (destination && pageKey(destination) !== pageKey(new URL(location.href))) {
    saveReturn({ to: pageKey(destination), from: location.href });
  }
}, true);

// Prefer the actual originating page and skip intermediate section entries.
document.querySelector('[data-shell-back]')?.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const target = returnTarget && localUrl(returnTarget);
  if (!target || pageKey(target) === pageKey(new URL(location.href))) {
    location.replace('/');
    return;
  }
  if (window.navigation?.entries) {
    const current = window.navigation.currentEntry;
    const entries = window.navigation.entries();
    const entry = entries.filter(item => item.index < current.index && item.url === target.href).at(-1);
    if (entry) {
      window.navigation.traverseTo(entry.key).finished.catch(() => location.replace(target.href));
      return;
    }
  }
  location.replace(target.href);
});
