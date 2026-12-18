// Run with CHROME_PATH set to a Chromium executable after npm run build.
const {spawn} = require('node:child_process');
const {mkdtempSync,readFileSync,existsSync} = require('node:fs');
const http=require('node:http'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../dist');
const server=http.createServer((req,res)=>{
  let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if (file===root || file.endsWith('/') || (existsSync(file) && require('node:fs').statSync(file).isDirectory())) file=path.join(file,'index.html');
  if (!file.startsWith(root+'/') || !existsSync(file)) {res.writeHead(404).end();return}
  res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');
  res.end(readFileSync(file));
});
const sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const chrome=spawn(process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless=new','--no-first-run','--disable-gpu','--ignore-certificate-errors','--remote-debugging-port=19378','--user-data-dir='+mkdtempSync('/private/tmp/chim-chrome-'),'about:blank'],{stdio:'ignore'});
  let ws;
  try {
    let tabs;
    for(let i=0;i<80;i++){try{tabs=await(await fetch('http://127.0.0.1:19378/json')).json();break}catch{await sleep(150)}}
    if(!tabs) throw Error('Chrome did not start');
    ws=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
    let seq=0;const pending=new Map(),errors=[];
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result)}}
      else if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
      else if(m.method==='Runtime.consoleAPICalled' && m.params.type==='error') errors.push(m.params.args.map(a=>a.value||a.description).join(' '));};
    const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))});
    const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
    await send('Runtime.enable');await send('Page.enable');
    for(const width of [360,414]){
      await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:true});
      await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/?width='+width});for(let i=0;i<120;i++){await sleep(250);if(await ev(`document.readyState==='complete' && !!document.querySelector('#eligibility-form')`)) break;}
      const result=await ev(`({ready:document.readyState,width:innerWidth,scroll:document.documentElement.scrollWidth,rows:document.querySelectorAll('[data-offer-row]').length,tiers:document.querySelector('#calc-tier').options.length, cards:document.querySelectorAll('#university-list .university-card').length})`);
      console.log(width,result);
      assert.equal(result.ready,'complete');assert.equal(result.width,width);assert.ok(result.scroll<=width+1,'Page overflows at '+width);
      assert.equal(result.rows,8);assert.ok(result.tiers>0);assert.equal(result.cards,9);
      const features=await ev(`(()=>{document.querySelector('.calc-actions button:nth-child(2)').click();document.querySelector('#eligibility-form').requestSubmit();return {four:!document.querySelector('.four-year-view').hidden,scenarios:document.querySelectorAll('.four-year-grid > div').length,review:document.querySelector('#eligibility-results').textContent.includes('needs review'),share:!!document.querySelector('#shortlist-handoff button')}})()`);
      assert.deepEqual(features,{four:true,scenarios:2,review:true,share:true});
      const tracking=await ev(`(()=>{const log=[];window.ChimwemweAnalyticsAdapter=(event,props)=>log.push([event,props]);window.ChimwemweTrack('shortlist_added',{universityId:'hangzhou-dianzi',email:'private@example.com'});window.ChimwemweTrack('unknown',{name:'private'});const box=document.querySelector('.compare-check');box.checked=true;box.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#eligibility-form').requestSubmit();return log})()`);
      assert.ok(tracking.some(([event])=>event==='eligibility_submitted'));
      assert.ok(tracking.some(([event])=>event==='shortlist_added'));
      assert.ok(!JSON.stringify(tracking).includes('private') && !JSON.stringify(tracking).includes('unknown'));
    }
    for(const width of [360,414]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:true});
      for(const route of ['/majors','/offers','/universities/hangzhou-dianzi','/payments','/share','/visa']) {
        await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+route});
        for(let i=0;i<120;i++){await sleep(250);if(await ev("document.readyState==='complete' && location.pathname==="+JSON.stringify(route)))break;}
        const result=await ev("({width:innerWidth,scroll:document.documentElement.scrollWidth,title:document.title,canonical:!!document.querySelector('link[rel=canonical]')})");
        assert.equal(result.width,width);assert.ok(result.scroll<=width+1,route+' overflows at '+width);assert.ok(result.canonical,route+' canonical');
      }
      console.log('Route layouts passed at '+width);
    }
    assert.deepEqual(errors,[],'Browser console errors');
  } finally {ws?.close();chrome.kill();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
