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
const creatorsOnly=process.argv.includes('--creators');
const fixture=live?null:await installArtifactFixture(run,events);
try{
 await run('Emulation.setFocusEmulationEnabled',{enabled:true});
 for(const [width,height] of [[320,640],[1440,900],[390,844],[820,1180]]){
  await run('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  const paths=creatorsOnly?['creators','en/creators']:
    width===320?['','company']:['','company','problems','research','careers','creators','ir','announcement'];
  for(const path of paths){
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
        check(!document.querySelector('[data-company-type="company"] [data-company-card]:not(#history) :is(img,svg,canvas,video)'), 'unexpected company artwork');
        for(const key of ['mission','vision']){
          const title=document.querySelector('#company-detail-'+key);
          const label=document.querySelector('#company-'+key+'-title');
          check(title.matches('h2') && parseFloat(getComputedStyle(title).fontSize)>parseFloat(getComputedStyle(label).fontSize),key+' title hierarchy');
          check(title.scrollWidth<=title.clientWidth+1,key+' overflow');
        }
        const timeline=document.querySelector('#history .company-history-list');
        check(timeline && timeline.style.getPropertyValue('--timeline-progress')!=='','history progress');
      }
      const move=async top=>{
        scrollTo({top,behavior:'instant'});
        // Background CDP targets can defer scroll events until their next paint.
        dispatchEvent(new Event('scroll'));
        await new Promise(r=>setTimeout(r,110));
      };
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
      const guide=document.querySelector('.creator-layout');
      if(guide){
        const sections=[...guide.querySelectorAll('.creator-document > .creator-section')];
        const menu=[...guide.querySelectorAll('.creator-contents a')];
        check(menu.length>0&&sections.length===menu.length+1&&sections[0].querySelector('h1')&&
          menu.every((link,i)=>link.hash==='#'+sections[i+1].id),'creator section order');
        const expected=innerWidth<768?sections:[guide.parentElement];
        check(cards.length===expected.length&&expected.every((section,i)=>section===cards[i]),'creator cards');
        for(const card of cards.slice(1)){
          await move(scrollY+card.getBoundingClientRect().top-header+100);
          check(Math.abs(card.getBoundingClientRect().top-header)<=1,'creator '+card.id);
        }
        const follow=async(selector,id)=>{
          const link=guide.querySelector(selector);
          if(!link?.offsetWidth){check(false,'missing link '+selector);return;}
          await new Promise((resolve,reject)=>{
            const timeout=setTimeout(()=>reject(Error('Missing fragment '+id)),4000);
            window.addEventListener('hashchange',()=>{clearTimeout(timeout);resolve()},{once:true});
            link.click();
          });
          const target=document.getElementById(id);
          const y=target.getBoundingClientRect().top;
          check(location.hash==='#'+id && document.activeElement===target && y>=header-1 && y<innerHeight-40,'readable '+id);
          if(innerWidth>=768){
            const current=guide.querySelector('.creator-contents [aria-current="location"]');
            const bounds=current?.getBoundingClientRect();
            check(current?.hash===location.hash && bounds.top>=header-1 && bounds.bottom<=innerHeight+1,'visible index '+id);
          }
        };
        if(${creatorsOnly}){
          check(!!guide.querySelector('.creator-quick'),'creator quick topics');
          await follow('.creator-quick a[href="#payouts"]','payouts');
          await follow('#payouts .creator-related a[href="#support"]','support');
          if(innerWidth<768){
            await follow('#support .creator-back','creator-topics');
            await follow('.creator-index a[href="#faq"]','faq');
          }else{
            await follow('.creator-contents a[href="#ownership"]','ownership');
            await follow('.creator-contents a[href="#faq"]','faq');
          }
          const answer=guide.querySelector('#faq a[href="#payouts"]');
          answer.closest('details').querySelector('summary').click();
          await follow('#faq details[open] a[href="#payouts"]','payouts');
        }
      }
      check(document.documentElement.scrollWidth<=innerWidth+1,'overflow');
      return {count:cards.length,errors};
    })()`);
    console.log(width,path,JSON.stringify(info));
    if(info.errors.length)process.exitCode=1;
    if(creatorsOnly && (width===820 || width===390)){
      const next=width===820?390:820;
      await run('Emulation.setDeviceMetricsOverride',{width:next,height,mobile:next<600,deviceScaleFactor:1});
      const kept=await evaluate(`(async()=>{
        const guide=document.querySelector('.creator-layout');
        const switched=()=>innerWidth===${next} && guide.parentElement.hasAttribute('data-company-card')===(innerWidth>=768);
        if(!switched())await new Promise((resolve,reject)=>{
          const timeout=setTimeout(()=>{observer.disconnect();reject(Error('Card layout did not switch'));},4000);
          const observer=new MutationObserver(()=>{
            if(switched()){clearTimeout(timeout);observer.disconnect();resolve();}
          });
          observer.observe(guide.parentElement,{attributes:true,attributeFilter:['data-company-card']});
        });
        const section=guide.querySelector('#payouts[data-creator-selected]');
        const title=section?.querySelector('h2').getBoundingClientRect();
        return location.hash==='#payouts' && title?.top>=document.querySelector('.site-header').getBoundingClientRect().bottom-1 &&
          title.bottom<=innerHeight && (innerWidth<768 || guide.querySelector('.creator-contents [aria-current]')?.hash==='#payouts');
      })()`);
      console.log(width,'to',next,path,'payout heading in view',kept);
      if(!kept)process.exitCode=1;
      await run('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
    }
  }
 }
 // A narrow desktop window can have a classic scrollbar. Its arrival must
 // not push a bookmarked heading underneath the fixed site header.
 if(creatorsOnly){
   await run('Emulation.setDeviceMetricsOverride',{width:320,height:720,mobile:false,deviceScaleFactor:1});
   for(const [path,lang,topic] of [['creators','ko','payouts'],['en/creators','en','faq']]){
     await navigate(path+'?lang='+lang+'#'+topic);
     const visible=await evaluate(`(async()=>{
       await new Promise(resolve=>setTimeout(resolve,140));
       const heading=document.querySelector('.creator-section:target h2')?.getBoundingClientRect();
       return document.documentElement.lang==='${lang}' && location.hash==='#${topic}' &&
         heading?.top>=document.querySelector('.site-header').getBoundingClientRect().bottom-1 && heading.bottom<=innerHeight;
     })()`);
     console.log(path,topic,'direct link heading in view',visible);
     if(!visible)process.exitCode=1;
   }
 }
}finally{
 if(fixture)await fixture.complete();
 await run('Emulation.clearDeviceMetricsOverride');
 await run('Emulation.setFocusEmulationEnabled',{enabled:false});
 await run('Page.navigate',{url:'about:blank'});ws.close();
}
