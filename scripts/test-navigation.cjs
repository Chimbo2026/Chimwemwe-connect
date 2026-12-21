const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../dist');
const origin = 'https://chimwemwe-connect-e9ac7.web.app';
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name)]);
}
const pages = walk(root).filter(f => f.endsWith('.html'));
const decode = s => s.replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n));
function pageUrl(file) {
  const p = '/' + path.relative(root,file);
  return p.endsWith('/index.html') ? p.slice(0,-10) || '/' : p === '/index.html' ? '/' : p;
}
function resolve(p) {
  const file = path.join(root,decodeURIComponent(p));
  return [file,path.join(file,'index.html'),file+'.html'].find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());
}
const idCache = new Map();
function ids(file) {
  if (!idCache.has(file)) idCache.set(file, new Set([...fs.readFileSync(file,'utf8').matchAll(/\bid=["']([^"']+)["']/g)].map(m=>decode(m[1]))));
  return idCache.get(file);
}
let count = 0;
for (const file of pages) {
  const html = fs.readFileSync(file,'utf8');
  const source = pageUrl(file);
  const base = /<base\s+href=["']\/["']/i.test(html) ? origin+'/' : origin+source;
  for (const m of html.matchAll(/<(a|script|img|link)\b[^>]*?\b(href|src)=["']([^"']+)["'][^>]*>/gi)) {
    const url = new URL(decode(m[3]),base);
    if (url.origin !== origin || !/^https?:$/.test(url.protocol)) continue;
    count++;
    const dest = resolve(url.pathname);
    assert.ok(dest, source+' → '+url.href+' missing file');
    if (m[1].toLowerCase()==='a' && url.hash && dest.endsWith('.html'))
      assert.ok(ids(dest).has(decodeURIComponent(url.hash.slice(1))), source+' → '+url.href+' missing anchor');
  }
}

// Back uses the recorded same-tab origin and a real fallback for direct visits.
const code=fs.readFileSync(path.join(__dirname,'../src/ui/site-shell.js'),'utf8');
function page(href, state=null, pending=null, type='navigate') {
  const listeners={}, menu={addEventListener(){},setAttribute(k,v){this[k]=v;}};
  const links={querySelectorAll(){return [];},classList:{remove(v){links.removed=v;}}};
  const location={href,origin:new URL(href).origin,pathname:new URL(href).pathname,replace(v){this.replaced=v;}};
  const history={length:3,state,replaceState(v){this.state=v;},go(n){this.steps=n;}};
  const sessionStorage={getItem(){return pending?JSON.stringify(pending):null;},removeItem(){},setItem(){}};
  const back={addEventListener(type,fn){listeners.back=fn;},href:origin+'/'};
  const document={documentElement:{classList:{add(){}}},getElementById(id){return id==='navlinks'?links:null;},
    querySelector(sel){return sel.includes('.menu-button')?menu:null;},
    querySelectorAll(sel){return sel==='[data-shell-back]'?[back]:[];},
    addEventListener(type,fn){listeners[type]=fn;}};
  const window={addEventListener(type,fn){listeners[type]=fn;}};
  vm.runInNewContext(code,{document,location,history,window,sessionStorage,performance:{getEntriesByType(){return [{type}];}},URL,URLSearchParams});
  return {listeners,location,history,menu,links,back};
}
const event=target=>({button:0,currentTarget:target,preventDefault(){this.prevented=true;}});
const source=page(origin+'/universities/southeast',null,{from:origin+'/offers',to:origin+'/universities/southeast',time:Date.now()});
assert.equal(source.history.state.chimFrom,origin+'/offers');
source.listeners.back(event(source.back));
assert.equal(source.history.steps,-1);
assert.equal(source.links.removed,'open');
source.listeners.pageshow();
assert.equal(source.menu['aria-expanded'],'false');
source.history.state=null;
source.listeners.hashchange();
assert.equal(source.history.state.chimDepth,1);
source.listeners.back(event(source.back));
assert.equal(source.history.steps,-2);
const direct=page(origin+'/universities/southeast');
direct.back.href=origin+'/offers#university-cost-cards';
direct.listeners.back(event(direct.back));
assert.equal(direct.location.replaced,origin+'/offers#university-cost-cards');
console.log('Navigation audit passed for '+pages.length+' pages and '+count+' internal links and assets');
