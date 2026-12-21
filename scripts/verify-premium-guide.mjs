import {installArtifactFixture} from './company-artifact-fixture.mjs';
import fs from 'node:fs';
const info=await(await fetch(process.env.NPQ_BROWSER_CDP_ENDPOINT+'/json/version')).json();
const ws=new WebSocket(info.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const pending=new Map(),events=new Map(),results=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}else events.get(m.method)?.(m)};
const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++i;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params,sessionId}));setTimeout(()=>{if(pending.delete(id))reject(Error(method+' timeout'))},25000).unref()});
const {sessionId}=await call('Target.attachToTarget',{targetId:process.env.NPQ_BROWSER_TARGET_ID,flatten:true});
const run=(m,p={})=>call(m,p,sessionId),ev=async expression=>{const r=await run('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};let fixture;
try{
 if(!process.argv.includes('--live'))fixture=await installArtifactFixture(run,events);
 await run('Page.enable');await run('Network.enable');await run('Network.setCacheDisabled',{cacheDisabled:true});
 for(const [width,lang] of [[320,'ko'],[390,'ko'],[1440,'ko'],[390,'en'],[1440,'en']]){
  await run('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<768});
  let loaded=new Promise(r=>events.set('Page.loadEventFired',r));await run('Page.navigate',{url:'https://company-dev.netmelonai.com/'+(lang==='en'?'en/':'')+'products/naepopquiz/?lang='+lang});await loaded;
  const card=await ev(`(async()=>{await document.fonts.ready;const c=document.querySelector('#product-premium'),actions=c.querySelector('.chapter-actions'),a=[...actions.querySelectorAll('a')],rect=a.map(x=>{const b=x.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,href:x.getAttribute('href')}});if(a.length!==2||!new URL(a[1].href).pathname.endsWith('/${lang==='en'?'en/':''}premium'))throw Error('Guide action missing');if(c.innerText.includes('스튜디오와 훈련 에이전트는 제공량')||c.innerText.includes('Studio and the training agent share your allowance'))throw Error('Removed sentence remained');if(rect[0].right>rect[1].left+1&&Math.min(rect[0].bottom,rect[1].bottom)>Math.max(rect[0].top,rect[1].top)+1)throw Error('CTA overlap');if(rect.some(x=>x.left<0||x.right>innerWidth))throw Error('CTA overflow');if(innerWidth>801&&actions.getBoundingClientRect().top<c.querySelector('.chapter-copy').getBoundingClientRect().bottom-1)throw Error('Desktop CTA placement');return {actions:rect}})()`);
  loaded=new Promise(r=>events.set('Page.loadEventFired',r));await ev(`document.querySelector('#product-premium .chapter-actions a[data-company-action="secondary"]').click()`);await loaded;
  const guide=await ev(`(async()=>{await document.fonts.ready;const source=await(await fetch('/premium-guide-source.json')).json(),items=source.locales['${lang}'],article=document.querySelector('[data-premium-guide]');if(!article||article.querySelectorAll('section').length!==items.length)throw Error('Missing guide benefits');for(const item of items){const s=document.getElementById('premium-'+item.id);if(s.querySelector('h2').textContent!==item.title||s.querySelector('p').textContent.replaceAll('\\n','')!==item.summary.replaceAll('\\\\n','').replaceAll('\\n',''))throw Error('App source text mismatch '+JSON.stringify({id:item.id,title:s.querySelector('h2').textContent,summary:s.querySelector('p').textContent,item}))}if(document.documentElement.scrollWidth>innerWidth)throw Error('Guide overflow');return {title:article.querySelector('h1').textContent,benefits:items.length,messageHash:source.messageHash}})()`);
  loaded=new Promise(r=>events.set('Page.loadEventFired',r));await ev(`document.querySelector('[data-premium-guide] a[data-company-action="secondary"]').click()`);await loaded;
  const back=await ev(`location.pathname.includes('/products/naepopquiz')&&location.hash==='#product-premium'`);if(!back)throw Error('Return navigation failed');
  const result={width,lang,card,guide,back};results.push(result);console.log(result);
 }
 fs.writeFileSync('/tmp/hp-premium-guide-'+(fixture?'artifact':'live')+'.json',JSON.stringify(results,null,2));
}finally{await fixture?.complete();await run('Network.setCacheDisabled',{cacheDisabled:false});await run('Emulation.clearDeviceMetricsOverride');ws.close()}
