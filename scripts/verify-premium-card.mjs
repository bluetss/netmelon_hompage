import {installArtifactFixture} from './company-artifact-fixture.mjs';
import fs from 'node:fs';
const info=await(await fetch(process.env.NPQ_BROWSER_CDP_ENDPOINT+'/json/version')).json();
const ws=new WebSocket(info.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const pending=new Map(),events=new Map(),results=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}else events.get(m.method)?.(m)};
const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++i;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params,sessionId}));setTimeout(()=>{if(pending.delete(id))reject(Error(method+' timeout'))},25000).unref()});
const {sessionId}=await call('Target.attachToTarget',{targetId:process.env.NPQ_BROWSER_TARGET_ID,flatten:true});
const run=(m,p={})=>call(m,p,sessionId);let fixture;
try{
 if(!process.argv.includes('--live'))fixture=await installArtifactFixture(run,events);
 await run('Page.enable');await run('Network.enable');await run('Network.setCacheDisabled',{cacheDisabled:true});
 for(const [width,height,lang] of [[390,844,'ko'],[930,950,'ko'],[1440,900,'ko'],[390,844,'en'],[930,950,'en'],[1440,900,'en']]){
  await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<768});
  const loaded=new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Page load timeout')),20000);events.set('Page.loadEventFired',()=>{clearTimeout(t);resolve()})});
  await run('Page.navigate',{url:'https://company-dev.netmelonai.com/'+(lang==='en'?'en/':'')+'products/naepopquiz/?lang='+lang});await loaded;
  const r=await run('Runtime.evaluate',{expression:`(async()=>{
   await document.fonts.ready;const c=document.querySelector('#product-premium'),a=[...c.querySelectorAll('.chapter-actions a')],icons=[...c.querySelectorAll('.plan-check')];
   if(a.length!==1||!a[0].href.endsWith('/billing'))throw Error('Expected subscription action only');
   if([...document.querySelectorAll('a[href]')].some(a=>/^\\/(?:en\\/)?premium(?:[?#/]|$)/.test(a.getAttribute('href'))))throw Error('Removed guide link remained');
   if(c.querySelector('table').rows.length!==10||icons.length!==11)throw Error('Comparison changed');
   if(icons.some(i=>!i.getAttribute('aria-label')||!i.querySelector('svg[aria-hidden="true"] path')||getComputedStyle(i).backgroundColor!=='rgba(0, 0, 0, 0)'))throw Error('Vector mark or accessible name missing');
   const alignment=[];for(const id of ['product-channel','product-premium']){const card=document.getElementById(id),box=card.getBoundingClientRect(),group=(id==='product-premium'?a[0]:card.querySelector('.chapter-actions')).getBoundingClientRect(),copy=card.querySelector('.chapter-copy').getBoundingClientRect(),stacked=matchMedia('(max-width:800px),(orientation:portrait)').matches,error=stacked?Math.abs((group.left+group.right-box.left-box.right)/2):Math.abs(group.left-copy.left);if(error>1)throw Error(id+' alignment');alignment.push({id,stacked,error})}
   if(document.documentElement.scrollWidth>innerWidth)throw Error('Overflow');
   return {actions:a.length,vectorMarks:icons.length,alignment};
  })()`,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
  const result={width,height,lang,...r.result.value};results.push(result);console.log(result);
 }
 fs.writeFileSync('/tmp/hp-premium-card-'+(fixture?'artifact':'live')+'.json',JSON.stringify(results,null,2));
}finally{await fixture?.complete();await run('Network.setCacheDisabled',{cacheDisabled:false});await run('Emulation.clearDeviceMetricsOverride');ws.close()}
