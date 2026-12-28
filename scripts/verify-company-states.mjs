import {readFile,writeFile} from 'node:fs/promises';
const release=JSON.parse(await readFile('dist/release-manifest.json','utf8'));
console.log(JSON.stringify({kind:'local-artifact-state-fixture',sourceCommit:release.sourceCommit,sourceDirty:release.sourceDirty}));
const endpoint=process.env.NPQ_BROWSER_CDP_ENDPOINT;
if(!endpoint)throw Error('Managed browser required');
const {webSocketDebuggerUrl}=await(await fetch(endpoint+'/json/version')).json();
const ws=new WebSocket(webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
let sequence=0;const pending=new Map(),events=new Map();
ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id)}else events.get(m.method)?.(m)};
function call(method,params={},sessionId){return new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'))},15000);pending.set(id,m=>{clearTimeout(timer);m.error?reject(Error(m.error.message)):resolve(m.result)});ws.send(JSON.stringify({id,method,params,sessionId}))})}
const {targetInfos}=await call('Target.getTargets');
const targetId=process.env.NPQ_BROWSER_TARGET_ID;if(!targetId)throw Error('Exact owned validation tab required');
const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
const run=(method,params={})=>call(method,params,sessionId);
async function evaluate(expression){const r=await run('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
async function navigate(url){const loaded=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Load timeout')),15000);events.set('Page.loadEventFired',()=>{clearTimeout(timer);events.delete('Page.loadEventFired');resolve()})});await run('Page.enable');await run('Page.navigate',{url});await loaded}
const choose=mode=>evaluate(`(()=>{document.querySelector('[data-theme-open]').click();document.querySelector('button[data-theme-mode="${mode}"]').click()})()`);
function rgb(s){return s.match(/[0-9.]+/g).slice(0,3).map(Number)}
function lum(v){const a=v.map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return a[0]*.2126+a[1]*.7152+a[2]*.0722}
function contrast(fg,bg){const [a,b]=[lum(rgb(fg)),lum(rgb(bg))].sort((a,b)=>a-b);return(b+.05)/(a+.05)}

const probes=[];
try {
 await run('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await run('Network.enable');
 await run('Network.setBlockedURLs',{urls:['*www.gstatic.com/firebasejs/*','*firestore.googleapis.com/*','*.firebaseio.com/*']});
 await run('Emulation.setDeviceMetricsOverride',{width:913,height:800,deviceScaleFactor:1,mobile:false});
 for(const width of [390,768,913,1440]) for(const fail of [false,true]){
  await run('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
  let timer;
  const paused=new Promise((resolve,reject)=>{timer=setTimeout(()=>reject(Error('Career data gate timeout')),15000);events.set('Fetch.requestPaused',m=>{clearTimeout(timer);resolve(m.params.requestId)})});
  await run('Fetch.enable',{patterns:[{urlPattern:'*127.0.0.1:4174/data/careers.ko.json',requestStage:'Request'}]});
  await navigate('http://127.0.0.1:4174/careers');
  const requestId=await paused;
  const initial=await evaluate(`(()=>{const list=document.querySelector('#list-view');return {spinner:!!document.querySelector('.careers-loading,.careers-loading-spinner'),listVisible:!list.hidden&&getComputedStyle(list).display!=='none',busy:list.getAttribute('aria-busy'),headline:!!document.querySelector('#hero-headline').textContent.trim(),countHidden:document.querySelector('.job-count').hidden,skeletonRows:document.querySelectorAll('#careers-skeleton .job-skeleton').length,skeletonVisible:!!document.querySelector('#careers-skeleton .job-row')?.getClientRects().length,decorative:document.querySelector('#careers-skeleton').getAttribute('aria-hidden')==='true',animation:getComputedStyle(document.querySelector('.job-skeleton .job-title'),'::after').animationName}})()`);
  if(initial.spinner||!initial.listVisible||initial.busy!=='true'||!initial.headline||!initial.countHidden||initial.skeletonRows!==JSON.parse(await readFile('data/careers.ko.json','utf8')).jobs.filter(job=>job.previewIntake).length||!initial.skeletonVisible||!initial.decorative||initial.animation!=='company-skeleton-shimmer')throw Error('Initial career shell/unknown-count regression');
  await run('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  if(await evaluate("getComputedStyle(document.querySelector('.job-skeleton .job-title'),'::after').animationName")!=='none')throw Error('Reduced motion skeleton regression');
  await run('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await evaluate('document.fonts.ready');
  const geometryExpression = `(()=>[...document.querySelectorAll('#job-list .job-row')].map(row=>[row,...row.querySelectorAll('.job-title,.job-mission,.job-tech-tag,.meta-chip,.job-arrow')].map(n=>{const r=n.getBoundingClientRect();return {className:n.className.replace(' job-skeleton',''),x:r.x,y:r.y,width:r.width,height:r.height}})))()`;
  const before = await evaluate(geometryExpression);
  if(process.env.COMPANY_VERIFY_CAPTURE!=='0' && !fail && [390,1440].includes(width))await writeFile('/tmp/company-careers-loading-'+width+'.png',Buffer.from((await run('Page.captureScreenshot',{format:'png'})).data,'base64'));
  await run(fail?'Fetch.failRequest':'Fetch.continueRequest',fail?{requestId,errorReason:'Failed'}:{requestId});
  await evaluate(`new Promise((resolve,reject)=>{const list=document.querySelector('#list-view');if(list.getAttribute('aria-busy')!=='true'){resolve();return}const t=setTimeout(()=>{o.disconnect();reject(Error('Career completion timeout'))},10000);const o=new MutationObserver(()=>{if(list.getAttribute('aria-busy')!=='true'){clearTimeout(t);o.disconnect();resolve()}});o.observe(list,{attributes:true,attributeFilter:['aria-busy']})})`);
  const result=await evaluate(`({busy:document.querySelector('#list-view').getAttribute('aria-busy'),countHidden:document.querySelector('.job-count').hidden,filtersHidden:document.querySelector('.filters').hidden,skeletonHidden:!document.querySelector('#careers-skeleton'),error:document.querySelector('#hero-headline').textContent.includes('불러오지 못')})`);
  if(!result.skeletonHidden||result.busy!=='false'||result.countHidden!==fail||result.filtersHidden!==fail||result.error!==fail)throw Error('Career completion/error state regression');
  let geometry = null;
  if (!fail) {
    const after = await evaluate(geometryExpression);
    if(process.env.COMPANY_VERIFY_CAPTURE!=='0' && [390,1440].includes(width))await writeFile('/tmp/company-careers-loaded-'+width+'.png',Buffer.from((await run('Page.captureScreenshot',{format:'png'})).data,'base64'));
    const differences = [];
    if (before.length !== after.length) differences.push('row count');
    before.forEach((row,i)=>row.forEach((box,j)=>{
      const next=after[i]?.[j];
      if(!next || ['x','y','width','height'].some(key=>Math.abs(box[key]-next[key])>1)) differences.push({row:i,element:j,before:box,after:next});
    }));
    geometry={rows:before.length,elements:before.reduce((n,row)=>n+row.length,0),differences};
    if(differences.length)throw Error('Loading/content geometry mismatch '+width+' '+JSON.stringify(differences.slice(0,3)));
  }
  probes.push({scenario:fail?'failed-data':'delayed-data',width,initial,result,geometry});
  await run('Fetch.disable');events.delete('Fetch.requestPaused');
 }
 await writeFile('/tmp/company-careers-skeleton-local.json',JSON.stringify(probes,null,2)+'\n');console.log(JSON.stringify(probes));

 await navigate('http://127.0.0.1:4174/careers');
 await evaluate(`new Promise((resolve,reject)=>{const n=document.querySelector('#list-view');if(n.getAttribute('aria-busy')!=='true'){resolve();return}const t=setTimeout(()=>{o.disconnect();reject(Error('Completion timeout'))},10000);const o=new MutationObserver(()=>{if(n.getAttribute('aria-busy')!=='true'){clearTimeout(t);o.disconnect();resolve()}});o.observe(n,{attributes:true})})`);
 await evaluate(`(()=>{const search=document.querySelector('#search-input');search.value='NPQ_NO_MATCH_20261214';search.dispatchEvent(new Event('input',{bubbles:true}))})()`);
 const empty=await evaluate(`({ok:!document.querySelector('#empty-state').hidden&&document.querySelector('#list-view').getAttribute('aria-busy')==='false'&&!document.querySelector('#careers-skeleton')})`);
 if(!empty.ok)throw Error('Actual filtered empty state regression');probes.push({scenario:'filtered-empty',...empty});
 await writeFile('/tmp/company-careers-skeleton-local.json',JSON.stringify(probes,null,2)+'\n');
 const styles=[];
 for(const width of [913,390]){
  await run('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:false});
  for(const route of ['company','en/company','careers','en/careers','ir','en/ir','research','en/research']){
   await navigate('http://127.0.0.1:4174/'+route);
   await evaluate(`new Promise((resolve,reject)=>{const list=document.querySelector('#list-view');if(!list||list.getAttribute('aria-busy')!=='true'){resolve();return}const t=setTimeout(()=>{o.disconnect();reject(Error('Career completion timeout'))},10000);const o=new MutationObserver(()=>{if(list.getAttribute('aria-busy')!=='true'){clearTimeout(t);o.disconnect();resolve()}});o.observe(list,{attributes:true,attributeFilter:['aria-busy']})})`);
   const result=await evaluate(`(()=>{const selector='.info-card,.structure-card,.contact-card,.company-core-value-card,.ir-card,.ir-form-card,.problem-card,.problem-detail-section,.problem-application-form,.technology-section,.technology-card,.stack-card,.quote-card,.ir-step-list li';const items=[...document.querySelectorAll(selector)].filter(n=>!n.matches('[data-company-card]')&&n.getClientRects().length);const bad=items.filter(n=>{const s=getComputedStyle(n);return parseFloat(s.borderTopLeftRadius)!==0||s.boxShadow!=='none'||s.backgroundColor!=='rgba(0, 0, 0, 0)'});const groups=[...document.querySelectorAll('.company-core-value-grid,.list-info,.technology-grid,.problem-detail-grid,.compact-grid,.message-grid,.principle-grid,.contact-grid')].filter(n=>n.getClientRects().length);return {items:items.length,bad:bad.length,multiColumn:groups.filter(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length!==(n.matches('.company-core-value-grid')&&innerWidth>=768?3:1)).length,spinner:!!document.querySelector('.careers-loading,.careers-loading-spinner')}})()`);
   if(result.bad||result.multiColumn||result.spinner)throw Error('Flat surface regression: '+route+' '+JSON.stringify(result));
   const rhythm=await evaluate(`(()=>{const title=document.querySelector('.research-paper h3,.job-title');const summary=document.querySelector('.research-summary,.job-mission');return {title:title?parseFloat(getComputedStyle(title).fontSize):null,body:summary?parseFloat(getComputedStyle(summary).fontSize):null,summaryGap:summary?parseFloat(getComputedStyle(summary).marginTop):null}})()`);
   if(rhythm.title!==null&&rhythm.title!==22||rhythm.body!==null&&(rhythm.body!==16||rhythm.summaryGap!==8))throw Error('Research/career item rhythm mismatch');
   styles.push({route,width,...result,...rhythm});
  }
 }
 await writeFile('/tmp/company-research-careers-rhythm-local.json',JSON.stringify(styles,null,2)+'\n');console.log(JSON.stringify(styles));
}finally{await run('Fetch.disable');await run('Network.setBlockedURLs',{urls:[]});await run('Emulation.setEmulatedMedia',{features:[]});await run('Emulation.clearDeviceMetricsOverride');await run('Page.navigate',{url:'https://company-dev.netmelonai.com/'});ws.close()}
