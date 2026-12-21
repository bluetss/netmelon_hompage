import {installArtifactFixture} from './company-artifact-fixture.mjs';
import fs from 'node:fs';
const info=await(await fetch(process.env.NPQ_BROWSER_CDP_ENDPOINT+'/json/version')).json();
const ws=new WebSocket(info.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const pending=new Map(),events=new Map(),results=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}else events.get(m.method)?.(m)};
const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++i;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params,sessionId}));setTimeout(()=>{if(pending.delete(id))reject(Error(method+' timeout'))},20000).unref()});
const {sessionId}=await call('Target.attachToTarget',{targetId:process.env.NPQ_BROWSER_TARGET_ID,flatten:true});
const run=(m,p={})=>call(m,p,sessionId);let fixture;
try{
 if(!process.argv.includes('--live'))fixture=await installArtifactFixture(run,events);
 await run('Page.enable');await run('Network.enable');await run('Network.setCacheDisabled',{cacheDisabled:true});
 for(const [width,height,lang] of [[390,844,'ko'],[390,667,'ko'],[320,568,'ko'],[390,667,'en'],[768,1024,'ko'],[1440,900,'ko']]){
  await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<768});
  const loaded=new Promise(r=>events.set('Page.loadEventFired',r));await run('Page.navigate',{url:'https://company-dev.netmelonai.com/'+(lang==='en'?'en/':'')+'products/naepopquiz/?lang='+lang});await loaded;
  const r=await run('Runtime.evaluate',{expression:`(async()=>{
   await document.fonts.ready;const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   await frame();const c=document.querySelector('#product-premium'),h=document.querySelector('.site-header'),p=c.querySelector('.chapter-copy p'),a=c.querySelector('.plan-subscribe');
   const top=h.getBoundingClientRect().bottom,room=innerHeight-top,anchor=c.previousElementSibling;
   const staged=anchor?.getAttribute('aria-hidden')==='true';
   const start=scrollY+(staged?anchor:c).getBoundingClientRect().top-top;
   scrollTo({top:start,behavior:'instant'});await frame();
   const entry={cardTop:c.getBoundingClientRect().top,labelTop:p.getBoundingClientRect().top};
   scrollBy({top:Math.min(100,room/3),behavior:'instant'});await frame();
   const hold={cardTop:c.getBoundingClientRect().top,labelTop:p.getBoundingClientRect().top};
   const padding=parseFloat(getComputedStyle(c).paddingTop);
   if(entry.labelTop<top+padding-2||hold.labelTop<top+padding-2)throw Error('Premium heading/header overlap '+JSON.stringify({top,padding,entry,hold,staged}));
   scrollTo({top:start+(staged?room:0)+Math.max(0,c.offsetHeight-room),behavior:'instant'});await frame();
   const b=a.getBoundingClientRect();
   if(b.top<top-1||b.bottom>innerHeight+2)throw Error('Subscription action unreachable '+JSON.stringify({top,bottom:b.bottom,actionTop:b.top,height:innerHeight}));
   if(document.documentElement.scrollWidth>innerWidth)throw Error('Horizontal overflow');
   return {headerBottom:top,padding,cardHeight:c.offsetHeight,staged,entry,hold,subscriptionBottom:b.bottom,rows:c.querySelector('table').rows.length};
  })()`,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);const result={width,height,lang,...r.result.value};results.push(result);console.log(result);
 }
 fs.writeFileSync('/tmp/hp-premium-spacing-'+(fixture?'artifact':'live')+'.json',JSON.stringify(results,null,2));
}finally{await fixture?.complete();await run('Network.setCacheDisabled',{cacheDisabled:false});await run('Emulation.clearDeviceMetricsOverride');ws.close()}
