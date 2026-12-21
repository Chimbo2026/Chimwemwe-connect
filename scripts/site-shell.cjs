// Shared navigation and footer for every generated HTML page.
const fs=require('node:fs'), path=require('node:path');
const {announcementMarkup}=require('./announcements.cjs');
const rates=require('../src/data/currency.js');
const shellCss=fs.readFileSync(path.join(__dirname,'../src/ui/site-shell.css'),'utf8');
const shellJs=fs.readFileSync(path.join(__dirname,'../src/ui/site-shell.js'),'utf8');
const hasPage=name=>fs.existsSync(path.join(__dirname,'../src',name+'.html'));
const dashboard=()=>hasPage('student-dashboard')?'<a href="/student-dashboard">My dashboard</a>':'';
const parents=()=>hasPage('parents')?'<a href="/parents">For parents</a>':'';
const nav = [
  ['Find university','/find-university'], ['Bachelor majors','/majors'], ['University offers','/offers'], ['Deadlines','/deadlines'],
  ['Scholarships','/scholarships'], ['Campus life','/campus-life'], ['Cities','/living-costs'], ['Services','/services'],
  ['Documents','/checklist'], ['FAQ','/faq'], ['Pricing','/pricing.html'], ['Student stories','/student-stories']
];
function navigation(path, dialogs) {
  const links=nav.map(([label,href])=>'<a href="'+href+'"'+(path===href||path===href.replace(/\.html$/,'')?' aria-current="page"':'')+'>'+label+'</a>').join('');
  const primary=[['Universities','/find-university'],['Scholarships','/scholarships'],['Campus life','/campus-life'],['Student stories','/student-stories']]
    .map(([label,href])=>'<a href="'+href+'"'+(path===href?' aria-current="page"':'')+'>'+label+'</a>').join('');
  const primaryApply=dialogs?'<button type="button" class="shell-apply js-apply-open">Apply</button>':'<a class="shell-apply" href="/?apply=1">Apply</a>';
  const backPath=path.startsWith('/universities/')?'/offers#university-cost-cards':'/';
  const back=['/','/index.html'].includes(path)?'':'<a class="shell-back" href="'+backPath+'" data-shell-back><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m7 7-7-7 7-7"/></svg><span>Back</span></a>';
  const apply=dialogs?'<button type="button" class="shell-apply js-apply-open">Apply</button>':'<a class="shell-apply" href="/?apply=1">Apply</a>';
  return '<header class="site-shell-header" id="site-top"><div class="shell-top"><div>'+announcementMarkup()+'<span>'+[dashboard(),parents(),'<label class="shell-currency" hidden>Currency <select id="site-currency"><option value="RMB">RMB</option><option value="USD">USD</option><option value="ZMW">ZMW</option></select></label>'].filter(Boolean).join(' · ')+'</span></div></div>'+
    '<nav class="shell-nav" aria-label="Main navigation"><a class="shell-brand" href="/"><span class="shell-mark" aria-hidden="true">中</span><span>CHIMWEMWE CONNECT<small>UNIVERSITY ADMISSIONS</small></span></a>'+
    '<div class="shell-primary-links" aria-label="Quick navigation">'+primary+primaryApply+'</div>'+back+'<button type="button" class="menu-button" aria-expanded="false" aria-controls="navlinks">Menu</button><div id="navlinks" class="shell-nav-links">'+links+apply+'</div></nav><div class="shell-mobile-shortcuts" aria-label="Quick links"><a href="/find-university">Find universities</a><a href="/deadlines">Deadlines</a><a href="/student-dashboard">Dashboard</a></div></header>';
}
function footer(dialogs,path) {
  const admin=dialogs?'<button type="button" class="js-admin-open">Admin sign in</button>':'<a href="/?admin=1">Admin sign in</a>';
  const upload=dialogs?'<button type="button" class="js-upload-open">Upload documents</button>':'<a href="/?upload=1">Upload documents</a>';
  return '<footer class="site-shell-footer"><div><strong>CHIMWEMWE CONNECT · UNIVERSITY ADMISSIONS</strong><nav aria-label="Footer navigation">'+
    dashboard()+'<a href="/track.html">Track application</a>'+parents()+'<a href="/payments">Payments</a>'+admin+upload+
    '<a href="'+path+'#site-top">Back to top ↑</a></nav><span>Study in China · Admissions & Scholarship Guidance</span><small>Rates as of '+rates.asOf+' · <a href="'+rates.sourceUrl+'">Bank of Zambia</a> mid-rates. Converted amounts are estimates.</small></div></footer>';
}
function applyShell(html,path='/') {
  const dialogs=html.includes('id="apply-dialog"');
  if(html.includes('<base href="/">')) html=html.replace(/href="#([^"]+)"/g,(_,fragment)=>'href="'+path+'#'+fragment+'"');
  html=html.replace(/<div class="topline">[\s\S]*?<\/div><\/div>/gi,'')
    .replace(/<header(?:\s[^>]*)?>[\s\S]*?<\/header>/gi,'')
    .replace(/<nav(?:\s[^>]*)?>[\s\S]*?<\/nav>/gi,'')
    .replace(/<footer(?:\s[^>]*)?>[\s\S]*?<\/footer>/gi,'');
  html=html.replace(/<body([^>]*)>/i,(_,attrs)=>'<body'+attrs+' class="site-shell-page" data-shell-page="'+(path==='/auth-action'?'auth':'public')+'">'+navigation(path,dialogs));
  html=html.replace('</body>',footer(dialogs,path)+'\n</body>');
  return html.replace('</head>','<style data-site-shell-styles>\n'+shellCss+'\n</style>\n<script src="/src/data/currency.js"></script><script src="/src/ui/currency.js"></script>\n<script>document.addEventListener("DOMContentLoaded",()=>{\n'+shellJs+'\n});</script>\n</head>');
}
module.exports={applyShell,nav};
