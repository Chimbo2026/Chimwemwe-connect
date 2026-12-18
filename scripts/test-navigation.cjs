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

// Exercise a Hosting redirect from /track.html to /track with a section as the origin.
const code = fs.readFileSync(path.join(__dirname,'../src/ui/site-shell.js'),'utf8');
const storage = new Map();
function page(href, referrer='') {
  const listeners = {};
  const location = {href, origin, replace(value){this.replaced=value;}};
  const history = {state:null, replaceState(value){this.state=value;}};
  const back = {addEventListener(type,fn){listeners.back=fn;}};
  const document = {
    documentElement:{classList:{add(){}}}, referrer,
    getElementById(){return null;},
    querySelector(selector){return selector==='[data-shell-back]' ? back : null;},
    addEventListener(type,fn){listeners[type]=fn;}
  };
  const sessionStorage = {getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  vm.runInNewContext(code,{document,location,history,sessionStorage,localStorage:sessionStorage,window:{},URL,URLSearchParams});
  return {listeners,location,history};
}
const source = page(origin+'/offers#university-cost-cards');
source.listeners.click({button:0,target:{closest(){return {href:origin+'/track.html',hasAttribute(){return false;}};}}});
const destination = page(origin+'/track',origin+'/offers');
assert.equal(destination.history.state.chimReturn,origin+'/offers#university-cost-cards');
destination.listeners.back({button:0,preventDefault(){}});
assert.equal(destination.location.replaced,origin+'/offers#university-cost-cards');
console.log('Navigation audit passed for '+pages.length+' pages and '+count+' internal links and assets');
