const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'../dist');
const {nav}=require('./site-shell.cjs');
const {pages}=require('./page-paths.cjs');
const {legacy}=require('./routes.cjs');
function exists(url) {
  const pathname=new URL(url,'https://example.com').pathname;
  const file=path.join(root,pathname);
  return fs.existsSync(file) && fs.statSync(file).isFile() ||
    fs.existsSync(path.join(file,'index.html')) || fs.existsSync(file+'.html');
}
function files(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]).filter(f=>f.endsWith('.html'));
}
assert.deepEqual(nav.map(x=>x[0]),['Find university','Bachelor majors','University offers','Deadlines','Scholarships','Campus life','Cities','Services','Documents','FAQ','Pricing','Student stories']);
for(const [,href] of nav) assert.ok(exists(href),'Missing navigation path '+href);
for(const [hash,href] of Object.entries(legacy)) assert.ok(exists(href),'Missing legacy target '+hash+' '+href);
for(const file of files(root)) {
  const html=fs.readFileSync(file,'utf8');
  assert.equal((html.match(/<header class="site-shell-header"/g)||[]).length,1,file+' header');
  assert.equal((html.match(/<footer class="site-shell-footer"/g)||[]).length,1,file+' footer');
  assert.ok(html.includes('data-site-shell-styles'),file+' stylesheet');
  const header=html.match(/<header class="site-shell-header"[\s\S]*?<\/header>/)[0];
  assert.ok(header.includes('shell-primary-links'),file+' primary navigation');
  for(const href of ['/find-university','/scholarships','/campus-life','/student-stories'])
    assert.ok(header.includes('href="'+href+'"'),file+' primary '+href);
  for(const href of [...header.matchAll(/href="([^"]+)"/g)].map(m=>m[1])) assert.ok(exists(href),file+' '+href);
}
for(const page of pages) {
  const html=fs.readFileSync(path.join(root,page.file),'utf8');
  assert.ok(html.includes('<h1>'+page.title+'</h1>'),page.file);
  for(const tag of ['rel="canonical"','name="description"','property="og:title"','property="og:description"','property="og:url"'])
    assert.ok(html.includes(tag),page.file+' '+tag);
}
console.log('Shared shell, page metadata, navigation and legacy paths passed');
