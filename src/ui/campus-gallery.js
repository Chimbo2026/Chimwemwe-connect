(() => {
  const gallery = document.querySelector('.campus-gallery');
  if (!gallery) return;
  const thumbs = [...gallery.querySelectorAll('[data-gallery-thumb]')];
  const previews = [...gallery.querySelectorAll('[data-gallery-preview]')];
  const dialog = gallery.querySelector('dialog');
  const next = gallery.querySelector('[data-gallery-next]');
  let selected = 0;
  if (!thumbs.length || !dialog || typeof dialog.showModal !== 'function') return;
  function select(index) {
    selected = (index + thumbs.length) % thumbs.length;
    thumbs.forEach((thumb,i) => {
      if (i === selected) thumb.setAttribute('aria-current','true');
      else thumb.removeAttribute('aria-current');
    });
    previews.forEach((preview,slot) => {
      const i = (selected + slot) % thumbs.length, photo = thumbs[i];
      const img = preview.querySelector('img');
      preview.dataset.galleryPreview = i;
      preview.href = photo.href;
      preview.setAttribute('aria-label','Open '+photo.dataset.label);
      img.src = photo.querySelector('img').src;
      img.alt = photo.querySelector('img').alt;
    });
    gallery.querySelector('.gallery-caption').textContent = thumbs[selected].dataset.label+' · '+(selected+1)+' of '+thumbs.length;
    const pill = gallery.querySelector('[data-gallery-pill]');
    if (pill) pill.textContent = (selected+1)+' / '+thumbs.length;
    if (dialog.open) renderDialog();
  }
  function renderDialog() {
    const photo = thumbs[selected], img = dialog.querySelector('[data-gallery-full]');
    img.src = photo.href; img.alt = photo.querySelector('img').alt;
    dialog.querySelector('[data-gallery-position]').textContent = (selected+1)+' / '+thumbs.length;
    dialog.querySelector('[data-gallery-label]').textContent = photo.dataset.label;
    dialog.querySelector('[data-gallery-credit]').textContent = photo.dataset.credit;
    dialog.querySelector('[data-gallery-source]').href = photo.dataset.source;
    const license = dialog.querySelector('[data-gallery-license]');
    license.href = photo.dataset.licenseUrl; license.textContent = photo.dataset.license;
  }
  thumbs.forEach((thumb,i) => thumb.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); select(i);
  }));
  previews.forEach(preview => preview.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); select(Number(preview.dataset.galleryPreview)); renderDialog(); dialog.showModal();
  }));
  next.hidden = thumbs.length < 2;
  next.addEventListener('click', () => select(selected+1));
  dialog.querySelector('[data-gallery-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-gallery-prev]').addEventListener('click', () => select(selected-1));
  dialog.querySelector('[data-gallery-forward]').addEventListener('click', () => select(selected+1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); select(selected+(event.key === 'ArrowRight'?1:-1));
    }
  });
  select(0);
})();
