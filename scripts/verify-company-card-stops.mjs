// Run only inside npq browser run, against the owned Windows Chrome target.
import {installArtifactFixture} from './company-artifact-fixture.mjs';
const endpoint = process.env.NPQ_BROWSER_CDP_ENDPOINT;
if (!endpoint) throw Error('Managed Chrome required');
const {webSocketDebuggerUrl} = await (await fetch(endpoint + '/json/version')).json();
const ws = new WebSocket(webSocketDebuggerUrl);
await new Promise((resolve,reject) => {ws.onopen=resolve; ws.onerror=reject;});
let sequence=0;
const pending=new Map(), events=new Map();
ws.onmessage=({data})=>{
  const message=JSON.parse(data);
  if(message.id){pending.get(message.id)?.(message);pending.delete(message.id);}
  else events.get(message.method)?.(message);
};
const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{
  const id=++sequence;
  const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},60000);
  pending.set(id,message=>{clearTimeout(timer);message.error?reject(Error(message.error.message)):resolve(message.result);});
  ws.send(JSON.stringify({id,method,params,sessionId}));
});
const {targetId}=await call("Target.createTarget",{url:"about:blank",background:true});
const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
const run=(method,params={})=>call(method,params,sessionId);
const evaluate=async expression=>{
  const result=await run('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
const base='https://company-dev.netmelonai.com';
async function navigate(route){const loaded=new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Load timeout')),60000);events.set('Page.loadEventFired',()=>{clearTimeout(t);events.delete('Page.loadEventFired');resolve()})});await run('Page.enable');await run('Page.navigate',{url:base+'/'+route});await loaded;await evaluate('document.fonts.ready')}
const live=process.argv.includes('--live');
const fixture=live?null:await installArtifactFixture(run,events);
try{
 await run('Emulation.setFocusEmulationEnabled',{enabled:true});
 for(const [width,height] of [[320,640],[1440,900],[390,844],[820,1180]]){
  await run('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  for(const path of width===320?['','company']:['','company','problems','research','careers','creators','ir','announcement']){
    await navigate(path);
    const info=await evaluate(`(async()=>{
      await new Promise(r=>setTimeout(r,140));
      const header=document.querySelector('.site-header').offsetHeight;
      const cards=[...document.querySelectorAll('[data-company-card]')].filter(c=>c.getClientRects().length);
      const c=cards[0]; const y=()=>Math.round(c.getBoundingClientRect().y);
      const start=y();
      scrollTo({top:130,behavior:'instant'});await new Promise(r=>setTimeout(r,100));
      const core=document.querySelector('#core-values'),grid=core?.querySelector('.company-core-value-grid');
      const room=innerHeight-header;
      const errors=[];
      const check=(valid,reason)=>{if(!valid)errors.push(reason)};
      check(start===header&&y()===header,'entry');
      if(core)check(core.offsetHeight<=room+1&&grid.scrollHeight<=room,'core height '+core.offsetHeight);
      if(core){
        const art=[...document.querySelectorAll('.company-form')];
        check(art.length===3,'story artwork');
        for(const scene of art){
          const text=scene.previousElementSibling.getBoundingClientRect(),box=scene.getBoundingClientRect();
          check(box.width>0&&(box.left>=text.right-1||box.top>=text.bottom-1),'art overlaps copy');
        }
        const value=grid.querySelector('.company-core-value-card'),symbol=core.querySelector('.company-compass');
        check(symbol?.querySelectorAll('circle').length===grid.children.length,'value count');
        value.dispatchEvent(new Event('pointerenter'));
        check(symbol?.querySelector('.highlight'),'value highlight');
        value.dispatchEvent(new Event('pointerleave'));
        check(!symbol?.querySelector('.highlight'),'value reset');
      }
      const move=async top=>{
        scrollTo({top,behavior:'instant'});
        // Background CDP targets can defer scroll events until their next paint.
        dispatchEvent(new Event('scroll'));
        await new Promise(r=>setTimeout(r,110));
      };
      if(core&&CSS.supports('d','path("M0,0L1,1")')){
        const mission=document.querySelector('#team-mission');
        const animation=mission.querySelector('.company-form path').getAnimations()[0];
        const initial=animation.currentTime;
        const previous=scrollY;
        await move(previous+mission.getBoundingClientRect().top-innerHeight*.5);
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)check(animation.currentTime===1000,'reduced motion');
        else check(animation.currentTime>0&&animation.currentTime<1000,'curve transition');
        await move(previous);
        check(Math.abs(initial-animation.currentTime)<2,'reverse transition');
      }
      if(c.offsetHeight>room+2){
        await move(c.offsetHeight);
        check(Math.abs(c.getBoundingClientRect().bottom-innerHeight)<=2,'bottom '+[scrollY,c.getBoundingClientRect().bottom,c.style.getPropertyValue('--stack-top'),c.previousElementSibling?.getBoundingClientRect().top,getComputedStyle(c).top]);
      }
      const preview=document.querySelector('#app-preview');
      if(preview){
        await move(scrollY+preview.getBoundingClientRect().top-header+40);
        const button=preview.querySelector('.home-install');
        const copy=preview.querySelector('.hero-motto-copy').getBoundingClientRect();
        const box=button?.getBoundingClientRect();
        const aligned=copy.width
          ? ['h2','#home-app-copy'].every(selector=>Math.abs(box?.left-preview.querySelector(selector).getBoundingClientRect().left)<=1)
          : Math.abs(box?.left+box?.width/2-document.documentElement.clientWidth/2)<=1;
        check(box?.width>0&&aligned,'install alignment');
      }
      for(const row of document.querySelectorAll('.company-content-row')){
        const title=row.querySelector('.company-row-main')?.getBoundingClientRect();
        const meta=row.querySelector('.company-row-meta')?.getBoundingClientRect();
        if(!title?.width||!meta?.width)continue;
        check(title.right<=meta.left+1||title.bottom<=meta.top+1||meta.bottom<=title.top+1,'metadata overlaps text');
      }
      if(document.querySelector('.creator-layout')){
        check(cards.length===(innerWidth<768?8:1),'creator count');
        for(const card of cards.slice(1)){
          await move(scrollY+card.getBoundingClientRect().top-header+100);
          check(Math.abs(card.getBoundingClientRect().top-header)<=1,'creator '+card.id);
        }
      }
      check(document.documentElement.scrollWidth<=innerWidth+1,'overflow');
      return {count:cards.length,errors};
    })()`);
    console.log(width,path,JSON.stringify(info));
    if(info.errors.length)process.exitCode=1;
  }
 }
}finally{
 if(fixture)await fixture.complete();
 await run('Emulation.clearDeviceMetricsOverride');
 await run('Emulation.setFocusEmulationEnabled',{enabled:false});
 await run('Page.navigate',{url:'about:blank'});ws.close();
}
