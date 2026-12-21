const {universities} = require('../src/data/universities.js');
const galleries = require('../src/data/campus-gallery.json');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const cssVersion = createHash('sha256').update(fs.readFileSync(require.resolve('../src/ui/home-overview.css'))).digest('hex').slice(0,12);
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function photoCard(key, index, label) {
  const u=universities.find(x=>x.key===key), p=galleries[key][index];
  return '<article class="overview-card"><a class="overview-image" href="/universities/'+esc(u.id)+'#gallery-title"><img loading="lazy" src="'+esc(p.src)+'" alt="'+esc(u.name+' · '+p.label)+'"></a>'+
    '<div class="overview-card-body"><h3>'+esc(label || u.name)+'</h3><p>'+esc(label?u.name:u.city+' · '+u.field)+'</p>'+
    '<a class="overview-link" href="/universities/'+esc(u.id)+(label?'#gallery-title':'')+'">'+(label?'View campus gallery':'View university')+' →</a>'+
    '<small>Photo: '+esc(p.creator)+' · <a href="'+esc(p.licenseUrl)+'">'+esc(p.license)+'</a> · <a href="'+esc(p.source)+'">Source</a> · Resized</small></div></article>';
}
function budgetExample() {
  const u=universities.find(x=>x.key==='hdu');
  const money=n=>'¥'+n.toLocaleString('en-US');
  const range=(a,b)=>a===b?money(a):money(a)+'–'+money(b);
  return '<div class="overview-budget"><strong>Example annual costs</strong><span>'+esc(u.name)+'</span><dl><div><dt>Tuition</dt><dd>'+range(u.tuition.min,u.tuition.max)+'</dd></div><div><dt>Accommodation</dt><dd>'+range(u.dorm.minAnnual,u.dorm.maxAnnual)+'</dd></div></dl><small>Before scholarships and other fees.</small></div>';
}
function overview() {
  return '<section class="home-overview" id="campus-preview"><div class="wrap"><div class="section-head"><div><div class="eyebrow">Campus life</div><h2>Explore campus life</h2><p>See university grounds, libraries and student accommodation.</p></div><a class="overview-link" href="/campus-life#campuses">See all campus photos →</a></div>'+
    '<div class="overview-grid campus-home-grid">'+[['zafu',0],['hdu',1],['hzcu',2],['seu',2]].map(([k,i])=>photoCard(k,i,galleries[k][i].label)).join('')+'</div></div></section>'+
    '<section class="home-overview" id="student-stories-preview"><div class="wrap"><div class="section-head"><div><div class="eyebrow">Student experiences</div><h2>Student stories</h2><p>Hear from students about studying in China.</p></div><a class="overview-link" href="/student-stories">Explore student stories →</a></div>'+
    '<p id="home-stories-message" role="status">Loading student stories…</p><div id="home-stories" class="home-stories-grid"></div></div></section>' +
    '<section class="home-overview overview-tint" id="scholarships-costs"><div class="wrap overview-split"><div><div class="eyebrow">Plan your budget</div><h2>Scholarships and costs</h2><p>Compare tuition, accommodation and conditional awards for each university. Estimate your first-year budget before applying.</p></div>'+
    '<div>'+budgetExample()+'<div class="overview-actions"><a class="overview-link primary" href="/offers">Compare costs →</a><a class="overview-link" href="/scholarships">Explore scholarships →</a></div></div></div></section>' +
    '<section class="home-overview overview-tint" id="application-overview"><div class="wrap"><div class="eyebrow">Your application journey</div><h2>Three steps to get started</h2>'+
    '<div class="overview-steps"><article><b>01</b><h3>Choose</h3><p>Explore universities and find a program.</p></article><article><b>02</b><h3>Prepare</h3><p>Review deadlines and gather your documents.</p></article><article><b>03</b><h3>Apply</h3><p>Start your application and track your progress.</p></article></div>'+
    '<div class="overview-actions"><a class="overview-link primary" href="/?apply=1">Start application →</a><a class="overview-link" href="/steps">Application steps →</a><a class="overview-link" href="/checklist">Document checklist →</a></div></div></section>';
}
function renderHomeOverview(home) {
  const marker='<section class="journey" aria-label="Student application steps">';
  if(!home.includes(marker)) throw Error('Home overview insertion point missing');
  return home.replace(marker,overview()+marker)
    .replace('href="/offers">Find my university','href="/find-university">Find my university')
    .replace('</body>','<script type="module" src="/src/ui/home-stories.js"></script></body>')
    .replace('</head>','<link rel="stylesheet" href="/src/ui/home-overview.css?v='+cssVersion+'"><style>main > section:not(.hero):not(.home-overview), main > .stats {display:none!important}</style></head>');
}
module.exports={renderHomeOverview};
