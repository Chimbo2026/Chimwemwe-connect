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
