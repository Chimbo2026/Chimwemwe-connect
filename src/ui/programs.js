(() => {
  const slug=new URLSearchParams(location.search).get('program');
  if(!slug)return;
  const row=[...document.querySelectorAll('[data-program]')].find(el=>el.dataset.program===slug);
  if(row){row.classList.add('program-selected');row.setAttribute('aria-current','true');row.scrollIntoView({block:'center'});}
})();
