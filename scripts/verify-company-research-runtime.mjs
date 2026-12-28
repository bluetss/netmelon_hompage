import {readFile,writeFile} from 'node:fs/promises';
const release=JSON.parse(await readFile('dist/release-manifest.json','utf8'));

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

import {installArtifactFixture} from './company-artifact-fixture.mjs';
const checks=[];let mode='updated',reads=0;
const artifact=await installArtifactFixture(run,events,{researchResponse:({snapshot})=>{
 reads++;if(mode==='failure')return {status:503};
 snapshot.categories[0].papers[0].conclusion='CMS publication <safe> & complete';
 return {snapshot};
}});
const check=(name,ok,details={})=>{checks.push({name,ok,...details});if(!ok)throw Error(name)};
const waitFor=expression=>evaluate("new Promise((resolve,reject)=>{const ready=()=>("+expression+");if(ready()){resolve();return}const observer=new MutationObserver(()=>{if(ready()){clearTimeout(timer);observer.disconnect();resolve()}});const timer=setTimeout(()=>{observer.disconnect();reject(Error('UI state timeout'))},10000);observer.observe(document.documentElement,{attributes:true,childList:true,subtree:true})})");
try{
 await run('Page.enable');
 await run('Emulation.setFocusEmulationEnabled',{enabled:true});
 for(const locale of ['ko','en']){
  await run('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  reads=0;await navigate('https://company-dev.netmelonai.com/'+(locale==='en'?'en/':'')+'research');
  await waitFor("document.querySelector('main').dataset.researchVersion");
  check(locale+'-published-update',await evaluate("document.querySelector('.research-paper .company-row-description').textContent==='CMS publication <safe> & complete'"));
  check(locale+'-inventory',await evaluate("document.querySelectorAll('[data-research-paper]').length===62&&document.querySelectorAll('.archive-grid nav a').length===8&&document.querySelectorAll('.paper-use').length===62&&document.querySelector('[data-company-layout]').classList.contains('company-stack-ready')"));
  check(locale+'-desktop-links',await evaluate("!document.querySelector('.research-picker').offsetWidth&&!!document.querySelector('.archive-grid nav a').offsetWidth"));
  const type=await evaluate("(()=>{const read=s=>getComputedStyle(document.querySelector(s)).fontSize;return {title:read('.research-paper .company-row-title'),body:read('.research-paper .company-row-description'),meta:read('.research-paper .company-row-meta')}})()");
  check(locale+'-row-tokens',type.title==='22px'&&type.body==='16px'&&type.meta==='12px',type);
  await run('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  if(!process.env.NPQ_SKIP_SCREENSHOTS)await run('Page.captureScreenshot',{format:'jpeg',quality:1});
  await new Promise(resolve=>setTimeout(resolve,300));
  check(locale+'-single-read-on-resize',reads===1,{reads});
  check(locale+'-mobile-overflow',await evaluate("document.documentElement.scrollWidth<=innerWidth+1"));
  check(locale+'-open-sheet',await evaluate(`(()=>{
   const trigger=document.querySelector('.research-picker');
   trigger.click();
   const sheet=document.querySelector('.research-sheet');
   const rows=[...sheet.querySelectorAll('.research-sheet-list button')];
   return trigger.offsetWidth>0&&sheet.open&&Math.abs(sheet.getBoundingClientRect().bottom-innerHeight)<2
    &&rows.length===8&&rows.filter(row=>row.hasAttribute('aria-current')).length===1
    &&rows.reduce((sum,row)=>sum+Number(row.lastChild.textContent),0)===62;
  })()`));
  await evaluate("document.querySelector('.research-sheet-header button').click()");
  check(locale+'-close-sheet',await evaluate("!document.querySelector('dialog.research-sheet').open&&document.activeElement.matches('.research-picker')"));
  await evaluate("document.querySelector('.research-picker').click();document.querySelectorAll('.research-sheet-list button')[2].click()");
  const landing=await evaluate(`(()=>{
   const section=document.getElementById('memory');
   const picker=document.querySelector('.research-picker');
   const selected=document.querySelector('.research-sheet-list button[aria-current]');
   const top=section.getBoundingClientRect().top;
   return {hash:location.hash,closed:!document.querySelector('.research-sheet').open,
    selected:selected===document.querySelectorAll('.research-sheet-list button')[2],
    label:picker.querySelector('span').textContent===selected?.firstChild.textContent,
    top,bottom:picker.parentElement.getBoundingClientRect().bottom,height:innerHeight,
    margin:getComputedStyle(section).scrollMarginTop,behavior:getComputedStyle(document.documentElement).scrollBehavior};
  })()`);
  check(locale+'-topic-navigation',landing.hash==='#memory'&&landing.closed&&landing.selected&&landing.label
    &&landing.top>=landing.bottom-1&&landing.top<landing.height,landing);
  if(!process.env.NPQ_SKIP_SCREENSHOTS)await writeFile('/tmp/company-research-'+locale+'-mobile.png',Buffer.from((await run('Page.captureScreenshot',{format:'png'})).data,'base64'));
 }
 mode='failure';reads=0;await navigate('https://company-dev.netmelonai.com/research');
 await waitFor("document.querySelector('.company-research-status:not([hidden]) button')");
 check('failed-update-preserves-content',await evaluate("document.querySelectorAll('[data-research-paper]').length===62&&!!document.querySelector('.company-research-status').textContent"));
 mode='updated';await evaluate("document.querySelector('.company-research-status button').click()");
 await waitFor("document.querySelector('main').dataset.researchVersion");
 check('explicit-retry-recovers',reads===2&&await evaluate("document.querySelector('.company-research-status')===null||document.querySelector('.company-research-status').hidden"),{reads});
 console.log(JSON.stringify({scope:'local-artifact-synthetic-publication',checks}));
}catch(error){process.exitCode=1;checks.push({error:error.message});console.error(error.message)}
finally{await run('Emulation.setFocusEmulationEnabled',{enabled:false});await artifact.complete();await run('Emulation.clearDeviceMetricsOverride');await run('Network.setBlockedURLs',{urls:[]});ws.close();await writeFile('/tmp/company-research-runtime-results.json',JSON.stringify({scope:'local-artifact-synthetic-publication',sourceCommit:release.sourceCommit,sourceDirty:release.sourceDirty,checks,fixture:artifact.receipt},null,2))}
