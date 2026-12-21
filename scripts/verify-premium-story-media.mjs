import {installArtifactFixture} from './company-artifact-fixture.mjs';
import fs from 'node:fs';
const info=await(await fetch(process.env.NPQ_BROWSER_CDP_ENDPOINT+'/json/version')).json();
const ws=new WebSocket(info.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const pending=new Map(),events=new Map(),results=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}else events.get(m.method)?.(m)};
const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++i;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params,sessionId}));setTimeout(()=>{if(pending.delete(id))reject(Error(method+' timeout'))},method==='Runtime.evaluate'?60000:25000).unref()});
const {sessionId}=await call('Target.attachToTarget',{targetId:process.env.NPQ_BROWSER_TARGET_ID,flatten:true});
const run=(m,p={})=>call(m,p,sessionId),ev=async expression=>{const r=await run('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};let fixture;
try{
 if(!process.argv.includes('--live'))fixture=await installArtifactFixture(run,events);
 await run('Page.enable');await run('Network.enable');await run('Network.setCacheDisabled',{cacheDisabled:true});
 for(const width of [390,1440]){
  await run('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<768});
  const loaded=new Promise(r=>events.set('Page.loadEventFired',r));await run('Page.navigate',{url:'https://company-dev.netmelonai.com/premium?lang=ko'});await loaded;
  const evidence=await ev(`(async()=>{
   await document.fonts.ready;const step=()=>new Promise(r=>requestAnimationFrame(r));await step();
   const films=[...document.querySelectorAll('[data-premium-film]')];
   if(films.length!==5||films.some(v=>v.hasAttribute('src')))throw Error('Offscreen video eagerly loaded');
   const wait=v=>new Promise((resolve,reject)=>{const t=setTimeout(()=>{v.removeEventListener('timeupdate',check);reject(Error('Video did not play '+v.dataset.premiumFilm))},12000);function check(){if(v.currentTime>.6){clearTimeout(t);v.removeEventListener('timeupdate',check);resolve()}}v.addEventListener('timeupdate',check);check()});
   const go=async card=>{const main=document.querySelector('[data-premium-story]'),all=[...main.querySelectorAll('[data-company-card]')],before=all.slice(0,all.indexOf(card));scrollTo({top:scrollY+main.getBoundingClientRect().top+before.reduce((n,c)=>n+c.offsetHeight+parseFloat(getComputedStyle(c).marginBottom),0)-document.querySelector('.site-header').getBoundingClientRect().height,behavior:'instant'});await step()};const checks=[];
   for(const id of ['premium-adFreePlayback','premium-backgroundPlayback','premium-offlinePackage']){
    const c=document.getElementById(id),v=c.querySelector('video');await go(c);await wait(v);
    if(films.filter(x=>!x.paused).length!==1)throw Error('Covered video still playing');
    const bounds=v.getBoundingClientRect();if(bounds.left<0||bounds.right>innerWidth||!v.videoWidth||!v.videoHeight)throw Error('Video dimensions/overflow');
    const b=v.parentElement.querySelector('button');b.click();await step();if(!v.paused)throw Error('Pause action failed');
    dispatchEvent(new Event('scroll'));if(!v.paused)throw Error('Manual pause was lost');
    b.click();await step();if(v.paused)throw Error('Resume action failed');
    checks.push({id,time:v.currentTime,dimensions:[v.videoWidth,v.videoHeight],width:bounds.width,pauseResume:true});
   }
   await go(document.getElementById('premium-advancedVoiceModels'));
   if(films.some(v=>!v.paused))throw Error('Media did not pause on leaving '+JSON.stringify(films.map(v=>({film:v.dataset.premiumFilm,paused:v.paused,top:v.closest('[data-company-card]').getBoundingClientRect().top}))));
   for(const id of ['premium-studioAccess','premium-agent']){const c=document.getElementById(id);await go(c);const v=c.querySelector('video');await wait(v);if(films.filter(x=>!x.paused).length!==1)throw Error('Multiple videos playing');checks.push({id,time:v.currentTime,dimensions:[v.videoWidth,v.videoHeight]});}
   return {checks,loaded:films.filter(v=>v.hasAttribute('src')).length};
  })()`);console.log(width,evidence);results.push({width,...evidence});
  await run('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const reduced=await ev(`(async()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)throw Error('Reduced motion query not applied');const videos=[...document.querySelectorAll('[data-premium-film]')];await Promise.all(videos.filter(v=>!v.paused).map(v=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Reduced motion pause event missing')),8000);v.addEventListener('pause',()=>{clearTimeout(t);resolve()},{once:true});if(v.paused){clearTimeout(t);resolve()}})));return videos.every(v=>v.paused)})()`);if(!reduced)throw Error('Reduced motion failed');
  await run('Emulation.setEmulatedMedia',{features:[]});
 }
 fs.writeFileSync('/tmp/hp-premium-story-media-'+(fixture?'artifact':'live')+'.json',JSON.stringify(results,null,2));
}finally{await fixture?.complete();await run('Network.setCacheDisabled',{cacheDisabled:false});await run('Emulation.setEmulatedMedia',{features:[]});await run('Emulation.clearDeviceMetricsOverride');ws.close()}
