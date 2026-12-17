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
const fixture=live?null:await installArtifactFixture(run,events,{voiceResponse:seed=>({
 ...seed,meaningSample:seed.meaningSample.filter(c=>c!=='th'),
 basicPlayback:seed.basicPlayback.filter(c=>c!=='th'),
 advancedPlayback:seed.advancedPlayback.filter(c=>c!=='ko')
})});
try{
 await run('Emulation.setFocusEmulationEnabled',{enabled:true});
 for(const [prefix,width,height] of [['',390,844],['',1440,900],['en/',1440,900],['',820,1180],['en/',320,640]]){
  await run('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  await navigate(prefix);
  const result=await evaluate(`(async()=>{
   const q=s=>document.querySelector(s);
   if(innerWidth<=700){
    const stage=q('.demo-stage'),frame=stage.querySelector('.device-frame');
    const sizes=[...document.querySelectorAll('.demo-anchor')].map((anchor,i)=>{
     anchor.scrollIntoView({behavior:'instant'});
     dispatchEvent(new Event('scroll'));
     if(+stage.dataset.companyStep!==i)throw Error('Expected product step '+i);
     if(q('.language-open').hidden!==(i!==4)||q('.flag-wave').hidden!==(i!==4))throw Error('Wrong language step');
     const box=frame.getBoundingClientRect(),video=q('video.selected').getBoundingClientRect();
     if(!video.width||!video.height)throw Error('Missing mobile demo');
     return [box.width,box.height,box.top-stage.getBoundingClientRect().top,video.width,video.height].map(Math.round).join(',');
    });
    if(sizes.length!==5||new Set(sizes).size!==1)throw Error('Inconsistent mobile demos '+sizes.join(' / '));
   }
   const moveTo=id=>{
     q('#naepopquiz-'+id).scrollIntoView({behavior:'instant'});
     dispatchEvent(new Event('scroll'));
   };
   // Background tabs can suspend the animation clock. Sample the actual effects.
   const effects=()=>q('[data-install-dock]').getAnimations({subtree:true});
   const settle=()=>effects().forEach(effect=>effect.finish());
   const desktop=innerWidth>700;
   const positions=[];
   if(desktop)for(const anchor of [...document.querySelectorAll('.demo-anchor')].slice(0,4)){
     anchor.scrollIntoView({behavior:'instant'});
     dispatchEvent(new Event('scroll'));
     settle();
     positions.push(q('[data-install-dock] .product-install-action').getBoundingClientRect().left);
   }
   if(desktop && Math.max(...positions)-Math.min(...positions)>1)throw Error('Desktop action misaligned '+positions);
   moveTo('agent');
   settle();
   const install=q('[data-install-dock] .product-install-action');
   const x=()=>install.getBoundingClientRect().left;
   const start=x();
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const sample=()=>{
     const slide=install.getAnimations().find(a=>a.effect.getKeyframes().some(k=>k.translate));
     if(reduced||desktop){if(slide)throw Error('Unexpected install slide');return x()}
     if(!slide)throw Error('Missing install slide');
     slide.pause();slide.currentTime=0;
     const first=x();
     slide.currentTime=180;
     const mid=x();
     slide.finish();
     const last=x();
     if(!(mid>Math.min(first,last)&&mid<Math.max(first,last)))throw Error('Invalid midpoint '+[first,mid,last]);
     return first;
   };
   moveTo('languages');
   const entry=sample();
   if(!reduced && Math.abs(entry-start)>2)throw Error('Install jumped on entry');
   settle();
   const end=x();
   if(getComputedStyle(q('.language-open')).opacity!=='1')throw Error('Language button did not appear');
   if((desktop?Math.abs(end-start)>1:end>=start-10) || install.getBoundingClientRect().right>q('.language-open').getBoundingClientRect().left)throw Error('Wrong install position '+[start,end]);
   moveTo('agent');
   const back=sample();
   if(!reduced && Math.abs(back-end)>2)throw Error('Install jumped on return');
   settle();
   if(Math.abs(x()-start)>1||!q('.language-open').hidden)throw Error('Install did not return');
   moveTo('languages');
   settle();
   if(q('[data-install-dock] .product-install-action')!==install)throw Error('Install was replaced');
   const v=q('video.selected'),heading=q('#languages-heading');
   const b=q('[data-install-dock] .language-open'),d=q('#language-options');
   if(!b||!b.offsetWidth||!d||q('.demo-text .language-summary'))throw Error('language controls');
   if(!q('[data-install-dock] .product-install-action')||q('.flag-wave').hidden)throw Error('missing language step');
   await Promise.all([...document.querySelectorAll('.flag-wave img')].map(img=>img.decode()));
   const flagsInWave=[...document.querySelectorAll('.flag-wave img')];
   const regionFiles=new Set([...d.querySelectorAll('tbody img')].map(img=>img.dataset.src||img.getAttribute('src')));
   if(flagsInWave.length!==regionFiles.size||flagsInWave.some(img=>!regionFiles.delete(img.getAttribute('src'))))throw Error('flag coverage');
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const flights=flagsInWave.map(img=>img.getAnimations()[0]);
     if(flights.some(f=>!f||f.playState!=='running'))throw Error('flag motion '+JSON.stringify([document.hidden,v.readyState,flights.slice(0,3).map(f=>[f?.playState,f?.animationName]),q('.demo-stage').getBoundingClientRect().top,flights.filter(f=>!f).length]));
     const rect=q('.flag-wave').getBoundingClientRect();
     const inside=()=>flagsInWave.filter(img=>{
       const box=img.getBoundingClientRect();
       return box.left>rect.left&&box.right<rect.right&&box.top>rect.top&&box.bottom<rect.bottom;
     });
     const before=inside();
     for(const f of flights)f.currentTime+=35000;
     if(!before.length||inside().every(img=>before.includes(img)))throw Error('flag rotation');
   }
   if(!v.dataset.src.endsWith('/languages.mp4')||!heading||heading.closest('[inert]'))throw Error('language step');
   // A background tab can suspend autoplay. Check decoding independently.
   if(v.readyState<2){
    await new Promise((resolve,reject)=>{
     v.addEventListener('loadeddata',resolve,{once:true});
     v.addEventListener('error',()=>reject(Error('video decode')),{once:true});
     v.preload='auto';
     if(!v.hasAttribute('src'))v.src=v.dataset.src;
     v.load();
    });
   }
   if(v.videoWidth!==432||v.videoHeight!==936)throw Error('video size');
   b.click();
   if(d.querySelectorAll('.training-languages li').length!==4)throw Error('training list');
   const rows=[...d.querySelectorAll('tbody tr')];
   await Promise.all([...d.querySelectorAll('img'),...document.querySelectorAll('.training-languages img')].map(i=>i.decode()));
   if(rows.some(row=>!row.querySelector('img[alt]'))||d.querySelectorAll('[data-voice="en"] img').length<2)throw Error('region examples');
   const flags=code=>[...d.querySelector('[data-voice="'+code+'"]').cells].slice(1).map(c=>c.textContent).join('');
   if(!${live}&&flags('th')!=='✓———') await new Promise((resolve,reject)=>{
     const obs=new MutationObserver(()=>{if(flags('th')==='✓———'){obs.disconnect();clearTimeout(timer);resolve()}});
     const timer=setTimeout(()=>{obs.disconnect();reject(Error('Policy not applied'))},9000);
     obs.observe(d.querySelector('tbody'),{subtree:true,childList:true});
   });
   if(!${live}&&(flags('ko')!=='✓✓✓—'||flags('th')!=='✓———'))throw Error('policy');
   if(rows.length!==76||flags('fil')!=='—✓✓—'||flags('en')!=='✓✓✓✓'||rows.filter(row=>row.cells[1].textContent==='✓').length!==4)throw Error('coverage');
   const input=d.querySelector('input');
   const filter=value=>{input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));return rows.filter(r=>!r.hidden)};
   if(!filter(d.lang==='ko'?'미국':'United States').some(row=>row.dataset.voice==='en')||filter('Filipino')[0]?.dataset.voice!=='fil'||filter('ZZZ000').length||d.querySelector('[role=status]').hidden||filter('').length!==76)throw Error('search');
   const scroll=d.querySelector('.language-scroll');
   if(!d.open||d.scrollWidth>d.clientWidth+1||scroll.scrollWidth>scroll.clientWidth+1)throw Error('overflow');
   await Promise.all(d.getAnimations().map(animation=>animation.finished));
   const shape=d.getBoundingClientRect();
   if(innerWidth<=1024&&Math.abs(shape.bottom-innerHeight)>2||innerWidth>1024&&Math.abs(shape.x+shape.width/2-innerWidth/2)>2)throw Error('layout');
   d.querySelector('button').click();
   if(d.open)throw Error('close');
   return {width:innerWidth,rows:rows.length,video:v.readyState,train:4};
  })()`);
  console.log(result);
  if(width===390||width===1440){
   await navigate(prefix+'careers');
   const tech=await evaluate(`(async()=>{
    const section=document.getElementById('technology-section');
    if(!section.getClientRects().length||!section.querySelector('.technology-card'))await new Promise(resolve=>{
      const obs=new MutationObserver(()=>{if(section.getClientRects().length&&section.querySelector('.technology-card')){obs.disconnect();resolve()}});
      obs.observe(section,{attributes:true,childList:true,subtree:true});setTimeout(()=>{obs.disconnect();resolve()},6000);
    });
    return [section.getClientRects().length,section.querySelectorAll('.technology-card').length,section.innerText.includes('ONNX Runtime') && !/just_audio|audio_service/.test(section.innerText),section.innerText.includes('Flutter Web')];
   })()`);
   console.log(tech);
   if(!tech[0]||tech[1]<8||!tech[2]||!tech[3])throw Error('technology');
   await navigate(prefix+'creators');
   if(!await evaluate("(()=>{const t=document.querySelector('#content').textContent;return !t.includes('76') && /공개하기 전에|Before publishing/.test(t)})()"))throw Error('creator languages');
  }
 }
}finally{
 if(fixture)await fixture.complete();
 await run('Emulation.clearDeviceMetricsOverride');
 await run('Emulation.setFocusEmulationEnabled',{enabled:false});
 await run('Page.navigate',{url:live?base+'/#naepopquiz-languages':'about:blank'});
 ws.close();
}
