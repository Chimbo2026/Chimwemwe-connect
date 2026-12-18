const fs = require('node:fs');
const path = require('node:path');
const { universities, siteFacts } = require('../src/data/universities.js');
const templates = require('../src/templates/universities.json');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist');
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const get = (obj, key) => key.split('.').reduce((v, k) => v?.[k], obj);
function render(template, university) {
  const majorList = '<ul class="major-list">' + university.programs.map(p =>
    '<li>' + escapeHtml(p.name) + ' <span class="language-tag">' + escapeHtml(p.language) + '</span></li>').join('') + '</ul>';
  template = template.replace('{{majorList}}', majorList);
  return template.replace(/{{(fmt:)?([\w.]+)}}/g, (_, fmt, key) => {
    const value = get(university, key);
    if (value == null) throw Error('Missing ' + university.key + '.' + key);
    return escapeHtml(fmt ? Number(value).toLocaleString('en-US') : value);
  });
}
function renderIndex() {
  let html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8');
  html = html.replace(/<!-- university:(major|row|panel):([a-z]+) -->/g, (_, kind, key) => {
    const u = universities.find(x => x.key === key);
    if (!u || !templates[key]?.[kind]) throw Error('Missing university template ' + key);
    let result = render(templates[key][kind], u);
    if (kind === 'major') result = result.replace('</details>', '<p><a href="/universities/' + u.id + '">University details →</a></p></details>');
    if (kind === 'panel') {
      const stamp = '<p class="fineprint">Verified ' + escapeHtml(u.verifiedOn) + ' · <a href="' + escapeHtml(u.sourceUrl) + '" target="_blank" rel="noopener noreferrer">Official notice ↗</a></p>';
      result = result.replace('</details></article>', stamp + '</details></article>');
    }
    return result;
  });
  html = html.replace(/{{(fmt:)?(site|u)\.([\w.]+)}}/g, (_, fmt, type, key) => {
    const parts = key.split('.');
    const universityKey = type === 'u' ? parts.shift() : null;
    const value = type === 'site' ? get(siteFacts, parts.join('.')) : get(universities.find(u=>u.key===universityKey), parts.join('.'));
    if (value == null) throw Error('Missing site value ' + key);
    return escapeHtml(fmt ? Number(value).toLocaleString('en-US') : value);
  });
  html = html.replace('<div data-pricing></div>', '<p><a href="/pricing.html">View pricing and payment information →</a></p>');
  html = html.replace('Applicants sit the CSCA test before applying.', 'Applicants sit the <a href="/csca.html">CSCA test</a> before applying.');
  html = html.replace('<section class="majors-section" id="offers">', '<section class="majors-section" id="offers">' + require('./testimonials.cjs').renderTestimonials());
  if (html.includes('<!-- university:')) throw Error('Unrendered university slot');
  return html;
}
function build() {
  fs.rmSync(out, {recursive:true, force:true});
  fs.mkdirSync(out, {recursive:true});
  require('./routes.cjs').writeRoutes(out,renderIndex());
  for (const file of ['connect.js','assets','src/data','src/ui']) {
    fs.mkdirSync(path.dirname(path.join(out,file)), {recursive:true});
    fs.cpSync(path.join(root,file), path.join(out,file), {recursive:true, filter: src => !src.endsWith('google-form-header.jpg')});
  }
  if(fs.existsSync(path.join(root,'404.html'))) fs.writeFileSync(path.join(out,'404.html'),require('./site-shell.cjs').applyShell(fs.readFileSync(path.join(root,'404.html'),'utf8'),'/404'));
  const {applyShell}=require('./site-shell.cjs');
  const auth=fs.readFileSync(path.join(root,'auth-action.html'),'utf8');
  fs.writeFileSync(path.join(out,'auth-action.html'),applyShell(auth,'/auth-action'));
  for (const page of ['share','payments']) {
    const html=fs.readFileSync(path.join(root,'src',page+'.html'),'utf8');
    fs.writeFileSync(path.join(out,page+'.html'),applyShell(html,'/'+page));
  }
  const {annotate}=require('./currency-html.cjs');
  function annotateFiles(dir){
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
      const file=path.join(dir,entry.name);
      if(entry.isDirectory())annotateFiles(file);
      else if(file.endsWith('.html'))fs.writeFileSync(file,annotate(fs.readFileSync(file,'utf8')));
    }
  }
  annotateFiles(out);
  console.log('Built dist/index.html');
}
if (require.main === module) build();
module.exports = { build, renderIndex, render, escapeHtml };
