const galleries = require('../src/data/campus-gallery.json');
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderGallery(university) {
  const photos = galleries[university.key];
  if (!photos?.length) return '';
  const name = escape(university.name);
  const image = (photo, eager = false) => '<img src="'+escape(photo.src)+'" alt="'+name+' · '+escape(photo.label)+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';
  const preview = (photo, index, slot) => '<a class="gallery-preview '+slot+'" data-gallery-preview="'+index+'" href="'+escape(photo.src)+'" aria-label="Open '+escape(photo.label)+'">'+image(photo,slot==='gallery-main')+'</a>';
  const thumbs = photos.map((p,i) => '<a class="gallery-thumb" data-gallery-thumb="'+i+'" data-label="'+escape(p.label)+'" data-credit="'+escape(p.creator)+'" data-source="'+escape(p.source)+'" data-license="'+escape(p.license)+'" data-license-url="'+escape(p.licenseUrl)+'" href="'+escape(p.src)+'"'+(i===0?' aria-current="true"':'')+'>'+image(p)+'<span>'+escape(p.label)+'</span></a>').join('');
  const credits = photos.map(p => '<li><a href="'+escape(p.source)+'" target="_blank" rel="noopener noreferrer">'+escape(p.title)+'</a> · '+escape(p.creator)+' · <a href="'+escape(p.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+escape(p.license)+'</a> · Resized</li>').join('');
  return '<section class="campus-gallery" aria-labelledby="gallery-title">'+
    '<div class="gallery-grid">'+preview(photos[0],0,'gallery-main')+(photos[1]?preview(photos[1],1,'gallery-side'):'')+(photos[2]?preview(photos[2],2,'gallery-side'):'')+
    '<span class="gallery-pill" data-gallery-pill>1 / '+photos.length+'</span>'+
    '<button type="button" class="gallery-next" data-gallery-next aria-label="Show next campus photo" hidden>›</button></div>'+
    '<div class="gallery-lower"><div class="gallery-left">'+
      '<div class="gallery-heading"><div><h2 id="gallery-title">Campus gallery</h2><p>Explore where you could study and live.</p></div><span class="gallery-count">'+photos.length+' photos</span></div>'+
      '<div class="gallery-thumbs" aria-label="Campus photos">'+thumbs+'</div>'+
      '<p class="gallery-caption" aria-live="polite">'+escape(photos[0].label)+'</p>'+
      '<details class="gallery-credits"><summary>Photo credits and licenses</summary><ul>'+credits+'</ul></details>'+
    '</div>'+
    '<aside class="gallery-cta-card"><h3>Explore this university</h3><div class="gallery-cta-stack"><a class="gallery-cta-outline" href="#university-programs">View programs</a><a class="gallery-cta-solid" href="/?apply=1">Start application</a></div></aside></div>'+
    '<dialog class="gallery-dialog" aria-label="Campus photo viewer"><div class="gallery-dialog-top"><span data-gallery-position></span><button type="button" data-gallery-close aria-label="Close photo viewer">×</button></div>'+
    '<img data-gallery-full alt=""><div class="gallery-dialog-caption"><strong data-gallery-label></strong><p><a data-gallery-source target="_blank" rel="noopener noreferrer">Photo source</a> · <span data-gallery-credit></span> · <a data-gallery-license target="_blank" rel="noopener noreferrer"></a> · Resized</p></div>'+
    '<div class="gallery-dialog-controls"><button type="button" data-gallery-prev>← Previous</button><button type="button" data-gallery-forward>Next →</button></div></dialog></section>';
}
module.exports = {renderGallery};
