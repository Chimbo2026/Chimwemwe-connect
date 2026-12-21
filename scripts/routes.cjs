const fs=require('node:fs'), path=require('node:path');
const {universities,siteFacts}=require('../src/data/universities.js');
const company=require('../src/data/company.js');
const {applyShell}=require('./site-shell.cjs');
const {pages}=require('./page-paths.cjs');
const pricing=require('../src/data/pricing.json');
const {renderPricing}=require('./pricing.cjs');
const csca=require('../src/data/csca.json');
const {renderCsca}=require('./csca.cjs');
const {renderPrograms}=require('./programs.cjs');
const {renderTrack}=require('./track-page.cjs');
const {renderCity}=require('./cities.cjs');
const {renderGallery}=require('./campus-gallery.cjs');
const {renderHomeOverview}=require('./home-overview.cjs');
const studyFinder=require('./study-finder.cjs');
const deadlines=require('./deadline-windows.cjs');
const origin='https://chimwemwe-connect-e9ac7.web.app';
const sections={majors:'majors',offers:'offers',deadlines:'deadlines',checklist:'documents','living-costs':'cities',faq:'faq',
  scholarships:'scholarships',graduate:'graduate',services:'services',steps:'steps'};
const legacy={home:'/',...Object.fromEntries(Object.entries(sections).map(([route,id])=>[id,'/'+route])),checklist:'/checklist',cities:'/living-costs',documents:'/checklist',calculator:'/offers',visa:'/visa',payments:'/payments'};
for(const u of universities) legacy['offer-'+u.key]='/universities/'+u.id;
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n==null?'Not published':'¥'+Math.round(n).toLocaleString('en-US');
const range=r=>!r?'Not published':r.min===r.max?money(r.min):money(r.min)+'–'+money(r.max);
const titles={'campus-life':'Explore campus life',majors:'Bachelor’s majors',offers:'University offers and costs',deadlines:'Application deadlines',checklist:'Application checklist','living-costs':'Living costs',visa:'Student visas',payments:'Tuition payments',faq:'Frequently asked questions',scholarships:'Scholarships',graduate:'Graduate study',services:'Admissions services',steps:'Application steps',parents:'Guide for parents','student-dashboard':'Student dashboard','student-stories':'Student stories'};
function metadata(html,route,title,description){
  const url=origin+route;
  const tags='<title>'+escape(title)+' | Chimwemwe Connect</title>\n<meta name="description" content="'+escape(description)+'">\n<link rel="canonical" href="'+url+'">\n<meta property="og:type" content="website">\n<meta property="og:title" content="'+escape(title+' | Chimwemwe Connect')+'">\n<meta property="og:description" content="'+escape(description)+'">\n<meta property="og:url" content="'+url+'">\n<meta property="og:image" content="'+origin+'/assets/og-share.jpg">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="'+escape(title+' | Chimwemwe Connect')+'">\n<meta name="twitter:description" content="'+escape(description)+'">\n<meta name="twitter:image" content="'+origin+'/assets/og-share.jpg">';
  html=html.replace(/<title>[\s\S]*?<\/title>/gi,'').replace(/<meta\s+(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/gi,'').replace(/<link\s+rel="canonical"[^>]*>/gi,'');
  return html.replace('</head>',tags+'\n</head>');
}
function base(html){return html.replace('<head>','<head>\n<base href="/">');}
function rewriteLinks(html){
  for(const [id,url] of Object.entries(legacy)) html=html.split('href="#'+id+'"').join('href="'+url+'"');
  // Use real destinations for detail links, including new-tab navigation.
  html=html.replace(/<a\b[^>]*\bdata-offer-link="([^"]+)"[^>]*>/g,(tag,key)=>{
    const u=universities.find(item=>item.key===key);
    if(!u) throw Error('Unknown university link '+key);
    return tag.replace(/\bhref="[^"]*"/,'href="/universities/'+u.id+'"').replace(/\sdata-offer-link="[^"]*"/,'');
  });
  return html;
}
function redirectScript(){
  return '<script>if(location.pathname==="/"||location.pathname==="/index.html"){const routes='+JSON.stringify(legacy)+';const path=routes[location.hash.slice(1)];if(path){location.replace(path+location.search);}}</script>';
}
function sectionPage(home,route,id){
  // Put the destination in the main landmark. Shared handlers still need
  // their controls, which remain outside the main in an inert support region.
  const main=home.match(/<main>([\s\S]*?)<\/main>/);
  if(!main) throw Error('Missing main content');
  let remaining=main[1];
  function take(re,label) {
    const found=remaining.match(re);
    if(!found) throw Error('Missing section '+label);
    remaining=remaining.replace(found[0],'');
    return found[0];
  }
  let content=take(new RegExp('<section\\b[^>]*\\bid="'+id+'"[^>]*>[\\s\\S]*?<\\/section>'),id);
  if(route==='deadlines') content+=take(/<section class="timeline"[\s\S]*?<\/section>/,'timeline');
  const dialogs=[];
  remaining=remaining.replace(/<dialog\b[\s\S]*?<\/dialog>/g,dialog=>{dialogs.push(dialog);return '';});
  const replacement='<main>'+content+'</main>'+dialogs.join('')+
    '<div hidden inert data-page-support>'+remaining+'</div>';
  return metadata(home.replace(main[0],replacement).replace('</head>','<style>[data-page-support]{display:none!important}</style></head>'),'/'+route,titles[route],titles[route]+' for studying in China with Chimwemwe Connect.');
}
const pageStyle='<style>*{box-sizing:border-box}body{margin:0;background:#f5f4ee;color:#102c36;font:18px/1.55 system-ui,sans-serif}main,nav{max-width:820px;margin:auto;padding:20px}h1,h2{font-family:Georgia,serif;line-height:1.15}h1{font-size:clamp(32px,7vw,48px)}section,table{background:#fffefa;border:1px solid #cbd9d2;border-radius:16px;margin:18px 0;padding:18px}a{color:#176458}table{width:100%;border-collapse:separate;border-spacing:0}td,th{text-align:left;padding:8px;overflow-wrap:anywhere}button,.handoff{background:#1e695b;color:white;border:0;border-radius:24px;padding:12px 20px;font:inherit}small{overflow-wrap:anywhere}[hidden]{display:none!important}</style>';
function shell(body,head=''){
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+pageStyle+head+'</head><body><nav><a href="/">Chimwemwe Connect</a> · <a href="/offers">University offers</a></nav><main>'+body+'</main></body></html>';
}
function universityPage(u){
  const phone=/^\d{8,15}$/.test(company.whatsapp)?company.whatsapp:'';
  const awards=u.awards.length?'<ul>'+u.awards.map((a,i)=>'<li><strong>'+escape(a.name)+'</strong> · '+escape(a.coveragePct!=null?a.coveragePct+'% tuition':a.amountCny!=null?money(a.amountCny):'Value not published')+(a.coversDorm?' · dorm covered':'')+'<br>'+escape(a.conditions)+' · '+escape(range(u.tierCosts[i]))+'</li>').join('')+'</ul>':'<p>No award values published.</p>';
  const extras=[['applicationFee','Application'],['insurance','Insurance'],['residencePermit','Residence permit'],['medicalCheck','Medical check']].map(([k,l])=>'<tr><th>'+l+'</th><td>'+money(u.extras[k])+'</td></tr>').join('');
  const body='<div data-university-page="'+escape(u.id)+'"><p class="university-crumb">'+escape(u.name)+'</p><h1>'+escape(u.name)+'</h1><p class="university-sub">'+escape(u.city)+', '+escape(u.province)+' · University profile · '+escape(u.field)+'</p>'+
    '<nav class="profile-shortcuts" aria-label="University sections"><a href="#university-programs">Programs</a><a href="#university-fees">Fees</a><a href="#university-scholarships">Scholarships</a><a href="/?apply=1">Apply →</a></nav>'+
    renderGallery(u)+
    '<section id="university-deadlines"><h2>Application deadlines</h2>'+deadlines.deadlineCards(u.key)+'</section>'+
    '<section id="university-programs"><h2>Programs</h2>'+renderPrograms(u)+'</section>' +
    '<section id="university-fees"><h2>Tuition and accommodation</h2><table><tbody><tr><th>Tuition / year</th><td>'+escape(range(u.tuition))+'</td></tr><tr><th>Room / year</th><td>'+escape(range({min:u.dorm.minAnnual,max:u.dorm.maxAnnual}))+'</td></tr><tr><th>Year 1 before awards</th><td>'+escape(range(u.year1.before))+'</td></tr><tr><th>Year 1 after awards</th><td>'+escape(range(u.year1.after))+'</td></tr></tbody></table></section>'+
    '<section id="university-scholarships"><h2>Awards and conditions</h2>'+awards+u.conditions.map(c=>'<p>'+escape(c)+'</p>').join('')+'<p>'+escape(u.notes)+'</p></section>'+
    '<section><h2>Separately listed fees</h2><table><tbody>'+extras+'</tbody></table></section>'+
    '<aside class="sf-source"><strong>Information checked</strong><p><time datetime="'+escape(u.verifiedOn)+'">'+escape(u.verifiedOn)+'</time></p><p>Confirm current program requirements with the university before applying.</p></aside>' +
    (phone?'<p><a class="handoff" href="https://wa.me/'+phone+'?text='+encodeURIComponent('Hi Chimwemwe Connect, I would like guidance on '+u.name+'.')+'" data-university-handoff="'+escape(u.id)+'" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></p>':'')+
    (u.key==='seu'?'<p><a href="/csca.html">CSCA guidance</a></p>':'')+
    '<p><a class="university-back" data-shell-back href="/offers#university-cost-cards">← Back to universities</a></p></div><script src="/src/ui/programs.js"></script><script src="/src/data/universities.js"></script><script src="/src/ui/track.js"></script><script src="/src/ui/campus-gallery.js"></script>';
  return metadata(shell(body,'<link rel="stylesheet" href="/src/ui/campus-gallery.css"><link rel="stylesheet" href="/src/ui/study-finder.css">'+deadlines.assets),'/universities/'+u.id,u.name+' international tuition and scholarships '+siteFacts.intake,
    u.name+' in '+u.city+': tuition, accommodation, listed awards and application costs.');
}
function writeRoutes(out,rendered){
  function write(route,html){const dir=path.join(out,route);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),applyShell(html,'/'+route));}
  rendered=rendered.replace('<div class="city-grid">','<p><a href="/cities/hangzhou.html">Hangzhou</a> · <a href="/cities/nanjing.html">Nanjing</a></p><div class="city-grid">');
  const home=base(rewriteLinks(rendered)).replace('<div class="faq-list">','<p><a href="/visa">Student visa guide →</a></p><div class="faq-list">');
  fs.writeFileSync(path.join(out,'index.html'),applyShell(metadata(renderHomeOverview(home).replace('</head>',redirectScript()+'</head>'),'/','University admissions in China','Explore university programs, scholarships and application planning in China.'),'/'));
  for(const page of pages) {
    const route='/'+page.file.replace(/\.html$/,'');
    const file=path.join(out,page.file);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    const isPricing=page.file==='pricing.html', isCsca=page.file==='csca.html';
    const body=page.file.startsWith('cities/')?renderCity(path.basename(page.file,'.html')):page.file==='track.html'?renderTrack():isPricing?renderPricing(pricing,company):isCsca?renderCsca(csca):page.body;
    const head=isPricing?'<link rel="stylesheet" href="/src/ui/pricing.css">':isCsca?'<link rel="stylesheet" href="/src/ui/csca.css">':'';
    fs.writeFileSync(file,applyShell(metadata(shell('<h1>'+escape(page.title)+'</h1>'+body,head),route,page.title,page.description),route));
  }
  for(const [route,id] of Object.entries(sections)) {
    let page=sectionPage(home,route,id);
    if(route==='deadlines') {
      page=page.replace(/<section class="deadline-section" id="deadlines">[\s\S]*?<\/section>/,
        '<section class="deadline-section" id="deadlines"><div class="wrap"><div class="eyebrow">Plan ahead</div><h1>Application deadlines</h1><p>Listed application windows from university notices. Dates vary by program.</p>'+
        deadlines.deadlineCards()+studyFinder.deadlineTool()+'</div></section>');
      page=page.replace('</head>',studyFinder.style+deadlines.assets+'\n</head>').replace('</body>',studyFinder.scripts+'\n</body>');
    }
    write(route,page);
  }
  write('find-university',metadata(shell(studyFinder.finder(),studyFinder.style),'/find-university','Find your university','Explore universities by subject, language and budget.'));
  write('campus-life',sectionPage(home,'campus-life','campuses'));
  for(const u of universities) write('universities/'+u.id,universityPage(u));
  const faq=rendered.match(/<article class="faq-item"><details><summary>What is the difference between an X1 and X2 student visa\?<\/summary>[\s\S]*?<\/article>/)?.[0]||'';
  write('visa',metadata(shell('<h1>Student visas</h1>'+faq.replace('<details>','<details open>')+'<p><a href="/faq">More questions</a></p>'),'/visa',titles.visa,'Read the site’s guidance on X1 and X2 student visas.'));
  for(const [route,title,description] of [
    ['student-dashboard','Student dashboard','Plan your shortlist, document preparation and application progress.'],
    ['student-stories','Student stories','Explore approved student experiences of studying in China.'],
    ['parents','Guide for parents','Costs, scholarships and safe payment questions for families planning study in China.']
  ]) {
    const file=path.join(__dirname,'../src',route+'.html');
    if(fs.existsSync(file)) {
      let html=fs.readFileSync(file,'utf8');
      if(route==='student-stories') html=html.replace('<!-- approved-stories -->',require('./testimonials.cjs').renderTestimonials()+
        '<section class="empty" id="our-sources"><h2>How we verify information</h2><p>University profiles show when their information was checked. Requirements and dates can change. Confirm them with the university before applying or paying.</p><ul>'+
        universities.map(u=>'<li><a href="/universities/'+escape(u.id)+'">'+escape(u.name)+'</a> · checked '+escape(u.verifiedOn)+'</li>').join('')+
        '</ul></section>');
      write(route,metadata(base(html),'/'+route,title,description));
    }
  }
  const payments=base(fs.readFileSync(path.join(__dirname,'../src/payments.html'),'utf8'));
  write('payments',metadata(payments,'/payments',titles.payments,'Tuition payment information for Zambia and Malawi.'));
  const share=base(fs.readFileSync(path.join(__dirname,'../src/share.html'),'utf8'));
  write('share',metadata(share,'/share','Parent summary','A printable university shortlist summary.'));
  const routes=['/',...pages.map(p=>'/'+p.file.replace(/\.html$/,'')),...Object.keys(titles).map(r=>'/'+r),'/find-university',...universities.map(u=>'/universities/'+u.id)];
  fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(r=>'<url><loc>'+origin+r+'</loc></url>').join('')+'</urlset>\n');
  fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
}
module.exports={writeRoutes,metadata,universityPage,legacy};
