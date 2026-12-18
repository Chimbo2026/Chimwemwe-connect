const {universities} = require('../src/data/universities.js');
const galleries = require('../src/data/campus-gallery.json');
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
  return '<section class="home-overview" id="university-recommendations"><div class="wrap"><div class="section-head"><div><div class="eyebrow">Featured universities</div><h2>Explore universities</h2></div><a class="overview-link" href="/offers#university-cost-cards">All universities →</a></div>'+
    '<div class="overview-grid">'+[['hdu',0],['hzcu',0],['zafu',0]].map(([k,i])=>photoCard(k,i)).join('')+'</div></div></section>'+
    '<section class="home-overview overview-tint" id="scholarships-costs"><div class="wrap overview-split"><div><div class="eyebrow">Plan your budget</div><h2>Scholarships and costs</h2><p>Compare tuition, accommodation and conditional awards for each university. Estimate your first-year budget before applying.</p></div>'+
    '<div>'+budgetExample()+'<div class="overview-actions"><a class="overview-link primary" href="/offers">Compare costs →</a><a class="overview-link" href="/scholarships">Explore scholarships →</a></div></div></div></section>' +
    '<section class="home-overview" id="campus-preview"><div class="wrap"><div class="section-head"><div><div class="eyebrow">Campus gallery</div><h2>Explore Campus Life</h2><p>See campus spaces, accommodation and sports facilities.</p></div><a class="overview-link" href="/campus-life#campuses">See all photos →</a></div>'+
    '<div class="overview-grid">'+[['zafu',0,'Campus'],['hzcu',2,'Student accommodation'],['hdu',3,'Sports facilities']].map(([k,i,l])=>photoCard(k,i,l)).join('')+'</div></div></section>'+
    '<section class="home-overview" id="student-stories-preview"><div class="wrap"><div class="eyebrow">Student experiences</div><h2>Student stories</h2><p>Explore student perspectives on studying in China as stories become available.</p><a class="overview-link" href="/student-stories">Visit student stories →</a></div></section>' +
    '<section class="home-overview overview-tint" id="application-overview"><div class="wrap"><div class="eyebrow">Your application journey</div><h2>Three steps to get started</h2>'+
    '<div class="overview-steps"><article><b>01</b><h3>Choose</h3><p>Explore universities and find a program.</p></article><article><b>02</b><h3>Prepare</h3><p>Review deadlines and gather your documents.</p></article><article><b>03</b><h3>Apply</h3><p>Start your application and track your progress.</p></article></div>'+
    '<div class="overview-actions"><a class="overview-link primary" href="/?apply=1">Start application →</a><a class="overview-link" href="/steps">Application steps →</a><a class="overview-link" href="/checklist">Document checklist →</a></div></div></section>';
}
function renderHomeOverview(home) {
  const marker='<section class="journey" aria-label="Student application steps">';
  if(!home.includes(marker)) throw Error('Home overview insertion point missing');
  return home.replace(marker,overview()+marker)
    .replace('href="/offers">Find my university','href="/find-university">Find my university')
    .replace('</head>','<link rel="stylesheet" href="/src/ui/home-overview.css"><style>main > section:not(.hero):not(.home-overview), main > .stats {display:none!important}</style></head>');
}
module.exports={renderHomeOverview};
