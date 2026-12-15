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
 for(const [prefix,width,height] of [['',390,844],['en/',1440,900],['',820,1180],['en/',320,640]]){
  await run('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  await navigate(prefix+'products/naepopquiz');
  const result=await evaluate(`(async()=>{
   const q=s=>document.querySelector(s);
   q('#naepopquiz-languages').scrollIntoView({behavior:'instant'});
   dispatchEvent(new Event('scroll'));
   await new Promise(r=>setTimeout(r,550));
   const v=q('video.selected'),b=q('.language-open'),d=q('#language-options');
   const rect=b.getBoundingClientRect();
   if(!v.dataset.src.endsWith('/languages.mp4')||b.closest('[inert]')||rect.top<0||rect.bottom>innerHeight)throw Error('language step '+rect.top);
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
   if(!${live}){
    const hidden=d.querySelector('[data-voice="th"]');
    if(!hidden.hidden)await new Promise((resolve,reject)=>{
      const obs=new MutationObserver(()=>{if(hidden.hidden){obs.disconnect();clearTimeout(timer);resolve()}});
      const timer=setTimeout(()=>{obs.disconnect();reject(Error('Policy not applied'))},9000);
      obs.observe(hidden,{attributes:true});
    });
    if(hidden.getClientRects().length||!['뜻 · 기본 음성','Meaning · Basic Voice'].includes(d.querySelector('[data-voice="ko"] small').textContent))throw Error('Published policy mismatch');
   }
   if(!['뜻을 제공하는 언어','Meaning languages'].includes(d.querySelector('h3').textContent))throw Error('meaning heading');
   const rows=[...d.querySelectorAll('li small')];
   const labels=d.lang==='en'||document.documentElement.lang.startsWith('en')
     ? ['Meaning','Meaning · Basic Voice','Meaning · Basic Voice · Premium Voice']
     : ['뜻','뜻 · 기본 음성','뜻 · 기본 음성 · 고급 음성'];
   if(d.querySelector('p')||rows.some(row=>!labels.includes(row.textContent)))throw Error('Unexpected language guidance');
   const coverage=labels.map(label=>rows.filter(row=>row.textContent===label).length);
   const voice=pattern=>rows.find(s=>pattern.test(s.closest('li').querySelector('.voice-name').textContent))?.textContent;
   if(rows.length!==76||!['뜻 · 기본 음성','Meaning · Basic Voice'].includes(voice(/필리핀어|Filipino/))||!['뜻 · 기본 음성 · 고급 음성','Meaning · Basic Voice · Premium Voice'].includes(voice(/영어|^English$/)))throw Error('voice coverage');
   await Promise.all([...d.querySelectorAll('img'),...document.querySelectorAll('.training-languages img')].map(i=>i.decode()));
   if(!d.open||d.querySelectorAll('li').length!==76||d.scrollWidth>d.clientWidth+1)throw Error('dialog');
   d.querySelector('button').click();
   if(d.open)throw Error('close');
   return {width:innerWidth,coverage,video:v.readyState,flags:document.querySelectorAll('.training-languages img,#language-options img').length};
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
 await run('Page.navigate',{url:live?base+'/products/naepopquiz#naepopquiz-languages':'about:blank'});
 ws.close();
}
