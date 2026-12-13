// Run only inside npq browser run, against the owned Windows Chrome target.
import {readFile, writeFile} from 'node:fs/promises';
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
  const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},15000);
  pending.set(id,message=>{clearTimeout(timer);message.error?reject(Error(message.error.message)):resolve(message.result);});
  ws.send(JSON.stringify({id,method,params,sessionId}));
});
const ownedTargets=(await call('Target.getTargets')).targetInfos;
const targetId=process.env.NPQ_BROWSER_TARGET_ID || ownedTargets.find(t=>t.type==='page'&&t.url.startsWith('http://127.0.0.1:4174/'))?.targetId || (await call('Target.createTarget',{url:'about:blank',background:true})).targetId;
const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
const run=(method,params={})=>call(method,params,sessionId);
const evaluate=async expression=>{
  const result=await run('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
const failures=[], results=[];
const release=JSON.parse(await readFile('dist/release-manifest.json','utf8'));
const mode=process.env.COMPANY_VERIFY_MODE==='flows'?'flows':process.env.COMPANY_VERIFY_SYNTHETIC_RESIZE==='1'?'synthetic':'browser';
const base=process.env.COMPANY_VERIFY_ORIGIN || 'http://127.0.0.1:4174';
// Minimized/background Chrome may suspend requestAnimationFrame entirely.
const settle=()=>new Promise(resolve=>setTimeout(resolve,200));
async function navigate(route){
  const loaded=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Load timeout: '+route)),15000);
    events.set('Page.loadEventFired',()=>{clearTimeout(timer);events.delete('Page.loadEventFired');resolve();});
  });
  await run('Page.navigate',{url:base+'/'+route}); await loaded; await settle();
}
try {
  await run('Page.enable');
  const manifest=JSON.parse(await readFile('dist/layout-manifest.json','utf8'));
  const requested=process.env.COMPANY_VERIFY_ROUTES?.split(',');
  const pages=manifest.filter(p=>p.cards>0&&(!requested||requested.includes(p.route)));
  if(requested&&pages.length!==requested.length)throw Error('Unknown verification route');
  for(const page of process.env.COMPANY_VERIFY_MODE === 'flows' ? [] : pages){
    await navigate(page.route.replace(/index\.html$/,'').replace(/\.html$/,''));
    for(const [width,height] of [[360,800],[740,390],[768,1024],[1024,768],[1440,900],[1920,540]]){
      await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
      await settle();
      if(process.env.COMPANY_VERIFY_SYNTHETIC_RESIZE==='1') await evaluate('window.dispatchEvent(new Event("resize"))');
      const result=await evaluate(`(()=>{
        const visible=e=>!!e.getClientRects().length;
        const cards=[...document.querySelectorAll('[data-company-card]')].filter(visible);
        const header=document.querySelector('.site-header');
        const actions=[...document.querySelectorAll('[data-company-action]')].filter(visible);
        const overflow=document.documentElement.scrollWidth-innerWidth;
        const badCards=cards.filter(c=>getComputedStyle(c).position!=='sticky'||c.offsetHeight<innerHeight-header.offsetHeight-2).length;
        const smallActions=actions.filter(a=>a.getBoundingClientRect().height<47).length;
        const narrowCards=cards.filter(c=>Math.abs(c.getBoundingClientRect().width-document.querySelector('[data-company-layout]').getBoundingClientRect().width)>2).length;
        const invalidImages=[...document.querySelectorAll('.product-card-media img[src]')].filter(i=>i.complete&&!i.naturalWidth).length;
        const stops=cards.map(c=>({actual:parseFloat(getComputedStyle(c).top),expected:Math.min(header.offsetHeight,innerHeight-c.offsetHeight),height:c.offsetHeight}));
        const badStops=stops.filter(s=>Math.abs(s.actual-s.expected)>2);
        return {overflow,cards:cards.length,badCards,narrowCards,badStops:badStops.length,stopDetails:badStops.slice(0,2),header:header.offsetHeight,smallActions,invalidImages,visibility:document.visibilityState,ready:document.querySelector('[data-company-layout]').classList.contains('company-stack-ready')};
      })()`);
      results.push({route:page.route,width,height,...result});
      if(result.overflow>1||result.badCards||result.narrowCards||result.badStops||result.smallActions||result.invalidImages||!result.ready)failures.push(results.at(-1));
    }
    console.log(JSON.stringify({route:page.route,checked:6,failures:failures.filter(f=>f.route===page.route)}));
  }
  if(process.env.COMPANY_VERIFY_MODE === 'flows') {
    const check=(name,value)=>{results.push({name,...value});if(!value.ok)failures.push({name,...value});console.log(JSON.stringify(results.at(-1)));};
    for(const locale of ['', 'en/']) {
      for(const [route,width,height] of process.env.COMPANY_VERIFY_CAPTURE ? [['',1440,900],['products/naepopquiz',1440,900],['company',1440,900],['research',1440,900],['creators',1024,768],['creators',390,844],['products/naepopquiz',390,844],['ir',390,844]] : []) {
        await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
        await navigate(locale+route);
        await run('Page.captureScreenshot',{format:'png'}); // Allow lazy artwork to enter the rendered viewport.
        await settle();
        await evaluate(`Promise.all([...document.querySelectorAll('.product-card-media img[src]')].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).map(i=>i.complete?Promise.resolve():new Promise((resolve,reject)=>{i.addEventListener('load',resolve,{once:true});i.addEventListener('error',()=>reject(Error('Product image failed')),{once:true});setTimeout(()=>reject(Error('Product image timeout')),5000)})))`);
        const shot=await run('Page.captureScreenshot',{format:'png'});
        await writeFile('/tmp/company-layout-'+(locale?'en-':'ko-')+(route.replaceAll('/','-')||'home')+'-'+width+'.png',Buffer.from(shot.data,'base64'));
      }
      await navigate(locale+'products/naepopquiz');
      await run('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false}); await settle();
      check(locale+'install-open',await evaluate(`(()=>{const a=document.querySelector('.product-install-action');a.focus();a.click();const d=document.querySelector('#app-install-dialog');return {ok:d.open&&d.contains(document.activeElement),open:d.open}})()`));
      await run('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      await run('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27}); await settle();
      check(locale+'install-return',await evaluate(`({ok:!document.querySelector('#app-install-dialog').open&&document.activeElement.matches('.product-install-action')&&document.body.style.overflow!=='hidden'})`));
      await navigate(locale+'research');
      await evaluate('window.scrollTo({top:0,behavior:"instant"})');
      try {
        await run('Input.dispatchMouseEvent',{type:'mouseWheel',x:800,y:600,deltaX:0,deltaY:650}); await settle();
        check(locale+'wheel-scroll',await evaluate('({ok:scrollY>0,scrollY})'));
      } catch(error) {check(locale+'wheel-scroll',{ok:false,blocked:error.message});}
      await evaluate('window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})'); await settle();
      check(locale+'footer-reachable',await evaluate(`(()=>{const r=document.querySelector('.site-footer').getBoundingClientRect();return {ok:r.top<innerHeight&&r.bottom<=innerHeight+2,top:r.top,bottom:r.bottom}})()`));
      await navigate(locale+'creators');
      check(locale+'creator-wide',await evaluate(`(()=>{const links=[...document.querySelectorAll('.creator-contents a')];for(const link of links)link.click();return {ok:links.length>0&&links.every(l=>document.getElementById(l.hash.slice(1)))&&links.filter(l=>l.hasAttribute('aria-current')).length===1}})()`));
      await run('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await settle();
      check(locale+'creator-mobile',await evaluate(`(()=>{const sections=[...document.querySelectorAll('.creator-section')];const menu=getComputedStyle(document.querySelector('.creator-contents')).display;return {ok:sections.every(s=>!s.hidden&&getComputedStyle(s).display!=='none')&&menu==='none',hidden:sections.filter(s=>s.hidden).length,menu,width:innerWidth}})()`));
      await navigate(locale+'ir');
      check(locale+'form-preserved',await evaluate(`(()=>{const f=document.querySelector('#ir-request-form'),i=f.querySelector('input[name=email]');i.value='layout-check@example.com';f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return {ok:i.value==='layout-check@example.com'&&!f.querySelector('button[type=submit]').disabled,status:!!document.querySelector('#ir-request-status').textContent}})()`));
      await run('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});await settle();
      for(const factor of [2,4]) {
        await run('Emulation.setDeviceMetricsOverride',{width:1280/factor,height:800/factor,deviceScaleFactor:factor,mobile:false});await settle();
        check(locale+'reflow-'+factor,await evaluate('({ok:document.documentElement.scrollWidth<=innerWidth+1})'));
      }
    }
  }
  if(failures.length)process.exitCode=1;
  console.log(JSON.stringify({mode,pages:mode==='flows'?undefined:pages.length,checks:results.length,failures:failures.length}));
} catch(error) {
  failures.push({operationError:error.message});process.exitCode=1;console.error(error.message);
} finally {
  await writeFile('/tmp/company-layout-'+mode+'-results.json',JSON.stringify({base,syntheticResize:process.env.COMPANY_VERIFY_SYNTHETIC_RESIZE==='1',sourceCommit:release.sourceCommit,sourceDirty:release.sourceDirty,results,failures},null,2));
  try {await run('Emulation.clearDeviceMetricsOverride');} catch(error) {console.error('Owned tab cleanup: '+error.message);process.exitCode=1;}
  ws.close();
}
