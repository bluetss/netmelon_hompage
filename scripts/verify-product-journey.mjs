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

 const errors=[];
 events.set('Runtime.exceptionThrown',({params})=>errors.push(params.exceptionDetails.exception?.description?.slice(0,180)));
 await run('Runtime.enable');
 for (const [width,height,lang] of [[390,844,''],[1440,900,'en/'],[820,1180,''],[320,640,'en/'],[1024,768,''],[375,720,'']]){
  await run('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1});
  await run('Emulation.setEmulatedMedia',{features:[
   {name:'prefers-reduced-motion',value:width===375?'reduce':'no-preference'},
   {name:'prefers-color-scheme',value:width===820?'dark':'light'}]});
  for(const path of ['','products/naepopquiz']){
   await navigate(lang+path);
   if(width===1440 && path){
    const mouse=(type,x)=>run('Input.dispatchMouseEvent',{
     type,x,y:Math.round(height*.56),button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1
    });
    for(const direction of [-1,1]){
     const x=width/2;
     await mouse('mousePressed',x);
     await mouse('mouseMoved',x+direction*40);
     await mouse('mouseMoved',x+direction*160);
     await mouse('mouseReleased',x+direction*160);
     await evaluate(`new Promise(resolve=>{
      const rail=document.querySelector('.fold-preview');
      if(!rail.classList.contains('sliding'))return resolve(true);
      rail.addEventListener('devicechange',()=>resolve(true),{once:true});
      setTimeout(()=>resolve(false),4000);
     })`);
     const selected=await evaluate("document.querySelector('.device-pages [aria-pressed=true]').textContent");
     if(selected!==(direction<0?'Galaxy Z Fold8':'iPhone Duo'))throw Error('Mouse drag failed: '+selected);
    }
   }
   const result=await evaluate(`(async()=>{
    const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
    const issues=[],check=(condition,id)=>{if(!condition)issues.push(id)};
    const wait=()=>new Promise(resolve=>setTimeout(resolve,100));
    const move=async (card,onScroll)=>{
     card.scrollIntoView({behavior:'instant',block:'start'});
     dispatchEvent(new Event('scroll'));
     onScroll?.();
     await wait();
    };
    const home=!!q('#app-preview'),install=q('.install-origin a');
    check(!!install,'initial install');
    if(home){
     await move(q('#app-preview'));
     const source=q('.voice-product [data-screen="shadow"] img');
     check(source.hasAttribute('src') && source.loading==='eager','transfer source ready to load');
     const initialY=scrollY;
     const tour=q('.demo-track');
     const start=tour.getBoundingClientRect().top+scrollY-innerHeight;
     const distance=innerHeight-q('.site-header').getBoundingClientRect().bottom;
     const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
     for(const delta of [.1,.5,.9,.99,.5,.1]){
      scrollTo({top:start+distance*delta,behavior:'instant'});
      dispatchEvent(new Event('scroll'));
      await wait();
      if(!reduced && !q('.screen-transfer')){
       check(source.isConnected && source.checkVisibility({visibilityProperty:true}),'keep loading source visible');
       await source.decode();
       await new Promise(resolve=>requestAnimationFrame(resolve));
      }
      const frame=q('.screen-transfer');
      check(reduced?!frame:!!frame,'transfer '+delta);
      if(frame){
       const image=frame.querySelector('img');
       const rect=image.getBoundingClientRect();
       check(image===source&&getComputedStyle(frame).position==='fixed'&&image.naturalWidth>0,'transfer image');
       // Enable hit testing only for this synchronous visibility assertion.
       image.style.pointerEvents='auto';
       try{
        for(const fraction of [.25,.5,.75]){
         check(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height*fraction)===image,'occluded '+delta+' '+fraction);
        }
       }finally{image.style.removeProperty('pointer-events')}
      }
     }
     scrollTo({top:initialY,behavior:'instant'});
     dispatchEvent(new Event('scroll'));
     await wait();
     check(!q('.screen-transfer') && source===q('.voice-product [data-screen="shadow"] img'),'release');
     check(q('#app-preview a.home-install')===install,'intro dock');
    }
    const stage=q('.demo-stage'),anchors=all('.demo-anchor');
    check(anchors.length===(home?5:0),'tour length');
    for(const [i,anchor] of anchors.entries()){
     await move(anchor);
     check(stage.dataset.companyStep===String(i),'step '+i);
     check(stage.contains(document.elementFromPoint(innerWidth*.48,innerHeight*.55)),'hidden stage '+i);
     const frame=stage.querySelector('.device-frame').getBoundingClientRect();
     check(frame.width>0&&frame.x>=0&&frame.right<=innerWidth+1,'frame '+i);
     const caption=q('.demo-text .selected').getBoundingClientRect();
     check(caption.bottom<=frame.top+2||caption.left>=frame.right-2||caption.right<=frame.left+2,'copy collision '+i);
     if(home||i>0)check(q('[data-install-dock] a')===install,'install dock '+i);
     check(!!q('video.selected')&&q('.language-open').hidden===(i!==4),'media '+i);
     check(document.documentElement.scrollWidth<=innerWidth,'overflow '+i);
    }
    const chapters=all('.product-chapter');
    check(chapters.length===(home?0:10),'chapters');
    for(const chapter of chapters){
     await move(chapter);
     check(chapter.contains(document.elementFromPoint(innerWidth*.5,innerHeight*.5)),chapter.id+' covered');
     check(document.documentElement.scrollWidth<=innerWidth,chapter.id+' overflow');
     if(chapter.id==='product-devices'){
      const strip=q('.fold-preview'),buttons=all('.device-turn');
      check(buttons.length===2&&!q('[data-model-choice]'),'two device films');
      for(const part of ['.cover','.inside']){
       const frames=buttons.map(b=>getComputedStyle(b.querySelector(part)));
       check(frames[0].borderTopLeftRadius!==frames[1].borderTopLeftRadius &&
         frames[0].borderTopWidth!==frames[1].borderTopWidth,'distinct device frames '+part);
      }
      const pages=all('#product-devices .device-pages button');
      check(pages.length===2 && pages.every(p=>p.offsetWidth>0),'device selectors');
      check(Math.abs(strip.scrollWidth-2*strip.clientWidth)<=2,'film layout');
      for(const [i,button] of buttons.entries()){
       const faces=[...button.querySelectorAll('video')];
       const keys=i?['fold-cover','fold']:['duo','duo-open'];
       check(faces.length===2&&faces.every((clip,index)=>clip.dataset.clip==='/media/ko/'+keys[index]+'.mp4'),'device posture mapping');
       const finished=new Promise(resolve=>{
        strip.addEventListener('devicechange',resolve,{once:true});
        setTimeout(resolve,4000);
       });
       pages[i].click();
       if(i && !matchMedia('(prefers-reduced-motion: reduce)').matches)check(strip.classList.contains('sliding'),'animated switch');
       await finished;
       await wait();
       check(pages[i].getAttribute('aria-pressed')==='true' && !button.closest('figure').inert,'selected device');
       for(const [index,clip] of faces.entries()){
        if(button.classList.contains('unfolded')!==Boolean(index))button.click();
        const motions=button.getAnimations({subtree:true});
        const slot=button.getBoundingClientRect();
        for(const fraction of [.15,.3,.4,.6,.8]){
         motions.forEach(a=>{a.pause();a.currentTime=a.effect.getTiming().duration*fraction});
         const bounds=button.querySelector('.hinged-panel').getBoundingClientRect();
         check(bounds.top>=slot.top+3 && bounds.bottom<=slot.bottom-3,'hinge clearance '+i+' '+fraction);
        }
        motions.forEach(a=>a.finish());
        await wait();
        check(button.classList.contains('flat')===Boolean(index),'hinge settled '+i);
        const panel=button.querySelector('.hinged-panel');
        const axis=button.querySelector('.device-axis');
        const hinge=panel.getBoundingClientRect();
        const center=axis.getBoundingClientRect().left+axis.offsetWidth/2;
        check(Math.abs((index?hinge.right:hinge.left)-center)<2,'spine position '+i);
        const r=clip.getBoundingClientRect();
        const visibleFrame=clip.parentElement.getBoundingClientRect();
        const area=button.getBoundingClientRect();
        check(Math.abs(visibleFrame.left+visibleFrame.width/2-area.left-area.width/2)<area.width*.025,'centered model');
        check(visibleFrame.left>=area.left-2 && visibleFrame.right<=area.right+2,'frame in slot '+i);
        if(!index)check(r.height>area.height*.8,'large cover');
        check(r.width>0 && faces[1-index].paused,'other posture paused');
        check(r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight,'device visible '+i);
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
         if(clip.readyState<2)await new Promise(resolve=>{
          const t=setTimeout(resolve,5000);
          clip.addEventListener('loadeddata',()=>{clearTimeout(t);resolve()},{once:true});
         });
         check(clip.readyState>=2&&!clip.paused,'device playback '+i);
         if(index===0){
          const ended=await new Promise(resolve=>{
           const t=setTimeout(()=>resolve(false),10000);
           clip.addEventListener('ended',()=>{clearTimeout(t);resolve(true)},{once:true});
           clip.playbackRate=8;
          });
          clip.playbackRate=1;
          check(ended,"cover video ended "+i);
          check(button.classList.contains('unfolded'),'automatic unfold');
         }
         check([...buttons[1-i].querySelectorAll('video')].every(v=>v.paused),'hidden film paused');
        }else check(!clip.getAttribute('src'),'reduced motion');
       }
       button.click();
       check(!button.classList.contains('unfolded'),'manual fold');
      }
     }
     if(chapter.id==='product-watch'){
      const strip=q('.watch-preview');
      const pages=all('#product-watch .device-pages button');
      const models=all('[data-watch]');
      check(pages.length===2 && models.length===2,'watch models');
      for(const [i,page] of pages.entries()){
       await new Promise(resolve=>{
        strip.addEventListener('devicechange',resolve,{once:true});
        page.click();
        setTimeout(resolve,4000);
       });
       const model=models[i],face=model.querySelector('.watch-face');
       const body=model.querySelector('.watch-body').getBoundingClientRect();
       const area=model.getBoundingClientRect();
       check(!model.inert && models[1-i].inert && page.getAttribute('aria-pressed')==='true','watch selection');
       check(Math.abs(body.x+body.width/2-area.x-area.width/2)<2,'watch centered');
       check(body.top-body.height*.2>=area.top && body.bottom+body.height*.2<=area.bottom && page.getBoundingClientRect().bottom<=innerHeight,'watch clearance');
       const film=model.querySelector('video');
       check(film.muted && film.loop && !face,'real watch video');
       check(models[1-i].querySelector('video').paused,'hidden watch paused');
       if(matchMedia('(prefers-reduced-motion: reduce)').matches)check(!film.hasAttribute('src'),'watch poster');
       else {
        if(film.readyState<2)await new Promise(resolve=>{
         const t=setTimeout(resolve,5000);
         film.addEventListener('loadeddata',()=>{clearTimeout(t);resolve()},{once:true});
        });
        check(!film.paused && film.videoWidth===(i?432:416) && film.videoHeight===(i?432:496),'watch playback '+i);
       }
      }
     }
     const carFilm=q('#product-car .car-film');
     if(chapter.id==='product-car'){
      const bounds=carFilm.parentElement.getBoundingClientRect();
      check(bounds.width>0 && bounds.left>=0 && bounds.right<=innerWidth+1 &&
       bounds.top>=chapter.querySelector('.chapter-copy').getBoundingClientRect().bottom-1 &&
       bounds.bottom<=innerHeight+1,'car console bounds');
      check(all('.watch-film').every(video=>video.paused),'covered watch paused');
      check(carFilm.muted && carFilm.loop && !chapter.querySelector('[data-remote]'),'recorded car film');
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)check(!carFilm.hasAttribute('src'),'car poster');
      else {
       if(carFilm.readyState<2)await new Promise(resolve=>{
        const timer=setTimeout(resolve,5000);
        carFilm.addEventListener('loadeddata',()=>{clearTimeout(timer);resolve()},{once:true});
       });
       check(carFilm.videoWidth===1080 && carFilm.videoHeight===600 && !carFilm.paused,'car playback');
      }
     }else check(carFilm.paused,'hidden car paused');
     const tabletFilm=q('#product-tablet .tablet-film');
     if(chapter.id==='product-tablet'){
      const bounds=tabletFilm.getBoundingClientRect();
      check(bounds.width>bounds.height && bounds.left>=0 && bounds.right<=innerWidth+1 && bounds.bottom<=innerHeight+1,'landscape tablet fits');
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)check(!tabletFilm.hasAttribute('src'),'tablet poster');
      else {
       if(tabletFilm.readyState<2)await new Promise(resolve=>{
        const timer=setTimeout(resolve,5000);
        tabletFilm.addEventListener('loadeddata',()=>{clearTimeout(timer);resolve()},{once:true});
       });
       check(tabletFilm.videoWidth>tabletFilm.videoHeight && !tabletFilm.paused,'tablet playback');
      }
     }else check(tabletFilm.paused,'hidden tablet paused');
     if(['product-channel','product-premium'].includes(chapter.id)){
      const copy=chapter.querySelector('.chapter-copy').getBoundingClientRect();
      const scene=chapter.querySelector('.chapter-scene').getBoundingClientRect();
      const actions=chapter.querySelector('.chapter-actions').getBoundingClientRect();
      const desktop=matchMedia('(min-width:801px) and (orientation:landscape)').matches;
      check(desktop ? Math.abs(actions.left-copy.left)<1 && actions.top>=copy.bottom-1 && actions.right<=scene.left+1
        : actions.top>=scene.bottom-1,chapter.id+' action placement');
     }
     if(chapter.id==='product-channel'){
      check(q('#product-channel [data-studio-entry]')?.href==='https://app-dev.naepopquiz.com/studio','studio target');
      check(q('#product-channel a[href$="/creators"]'),'creator guide');
     }
     if(chapter.id==="product-premium"){
      for(const selector of ['.chapter-copy','h2','.chapter-copy p:last-child']){
       const current=getComputedStyle(q('#product-premium '+selector));
       const previous=getComputedStyle(q('#product-room '+selector));
       for(const key of ['textAlign','justifyItems','fontSize','lineHeight','maxWidth','textWrap']){
        check(current[key]===previous[key],selector+' shared message '+key);
       }
      }
      const plans=q("#product-premium table");
      check(plans.rows.length===10 && getComputedStyle(plans).borderCollapse==="separate","plan rows");
      check(getComputedStyle(plans.rows[1].cells[1]).textAlign==="center","plan alignment");
     }
     for(const film of all('video[data-recording]')){
      if(!chapter.contains(film)||matchMedia('(prefers-reduced-motion: reduce)').matches){
       check(film.paused,film.className+' paused');
      }else{
       if(film.readyState<2)await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error(film.className+' not ready')),8000);
        film.addEventListener('loadeddata',()=>{clearTimeout(timer);resolve()},{once:true});
       });
       check(!film.paused && film.videoWidth>0 && (film.classList.contains("controls-film")?film.videoWidth>film.videoHeight:film.videoHeight>film.videoWidth),film.className+' playback');
      }
     }
     const roomFilm=q('#product-room .room-film');
     if(chapter.id==='product-room'){
      const covers=all('#product-room .room-covers img');
      check(covers.length===4,'challenge covers');
      await Promise.all(covers.map(image=>image.decode()));
      check(new Set(covers.map(image=>getComputedStyle(image).getPropertyValue('--tilt').trim())).size===4 &&
        covers.every(image=>getComputedStyle(image).getPropertyValue('--tilt').trim()),'four challenge cover positions');
      const bounds=roomFilm.getBoundingClientRect();
      check(bounds.width>100 && bounds.height>bounds.width && bounds.left>=0 && bounds.right<=innerWidth+1 &&
        bounds.top>=0 && bounds.bottom<=innerHeight+1,'challenge framing');
      check(tabletFilm.paused,'classroom paused during challenge');
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){
       check(!roomFilm.hasAttribute('src') && roomFilm.paused,'challenge poster');
      }else{
       if(roomFilm.readyState<2)await new Promise(resolve=>{
        const timer=setTimeout(resolve,5000);
        roomFilm.addEventListener('loadeddata',()=>{clearTimeout(timer);resolve()},{once:true});
       });
       check(roomFilm.videoWidth<roomFilm.videoHeight && !roomFilm.paused,'challenge playback');
      }
     }else check(roomFilm.paused,'hidden challenge paused');
     if(chapter.id==='product-room'){
      check(all('.fold-frame video').every(c=>c.paused),'covered device playback');
     }
    }
    if(!home){
     check(chapters.at(-1).id==='product-premium','Premium ends the product journey');
     const controls=q('.controls-film'),rim=controls.closest('.device-rim');
     for(const style of [getComputedStyle(controls),getComputedStyle(rim),getComputedStyle(rim,'::before')]){
      check(style.borderBottomLeftRadius==='0px' && style.borderBottomRightRadius==='0px' && parseFloat(style.borderTopLeftRadius)>0,'Square lock screen crop with rounded top');
     }
     await move(q('.site-footer'));
     check(q('.controls-film').paused,'Lock screen pauses at footer');
    }else{
     q('.language-open').click();
     check(q('#language-options').open,'language action');
     q('#language-options').close();
     const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
     const hasFlight=()=>install.getAnimations().some(a=>a.effect.getKeyframes().some(f=>f.transform?.includes('translate')));
     await move(q('.site-footer'),()=>check(hasFlight()!==reduced,'footer flight'));
     check(q('.install-origin a')===install,'footer header');
     install.getAnimations().forEach(a=>a.finish());
     await move(anchors[4],()=>check(hasFlight()!==reduced,'reverse flight'));
     check(q('[data-install-dock] a')===install,'return from footer');
     await move(anchors[3]);
     check(q('[data-install-dock] a')===install,'back to agent');
    }
    install.click();
    check(q('#app-install-dialog').open,'install action');
    q('#app-install-dialog').close();
    scrollTo({top:0,behavior:'instant'});dispatchEvent(new Event('scroll'));await wait();
    check(q('.install-origin a')===install,'back to header');
    return issues;
   })()`);
   console.log(width,lang+path,result);
   if(result.length)process.exitCode=1;
  }
 }
 if(errors.length)throw Error(errors[0]);
 if(fixture?.receipt.failures.length)throw Error(JSON.stringify(fixture.receipt.failures));
}finally{
 if(fixture)await fixture.complete();
 await run('Emulation.setEmulatedMedia',{features:[]});
 await run('Emulation.clearDeviceMetricsOverride');
 await run('Emulation.setFocusEmulationEnabled',{enabled:false});
 await run('Page.navigate',{url:'about:blank'});ws.close();
}
