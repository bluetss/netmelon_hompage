// Run only inside npq browser run, against the owned Windows Chrome target.
import {readFile, writeFile} from 'node:fs/promises';
import {installArtifactFixture} from './company-artifact-fixture.mjs';
import {verificationRelease} from './company-verification-release.mjs';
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
let artifact;
const release=await verificationRelease();
const mode=['flows','navigation'].includes(process.env.COMPANY_VERIFY_MODE)?process.env.COMPANY_VERIFY_MODE:process.env.COMPANY_VERIFY_SWEEP==='1'?'resize':process.env.COMPANY_VERIFY_SYNTHETIC_RESIZE==='1'?'synthetic':'browser';
const base=process.env.COMPANY_VERIFY_ORIGIN || 'http://127.0.0.1:4174';
// Minimized/background Chrome may suspend requestAnimationFrame entirely.
const settle=()=>new Promise(resolve=>setTimeout(resolve,200));
const captureFrame=async()=>{if(process.env.COMPANY_VERIFY_CAPTURE!=='0')await run('Page.captureScreenshot',{format:'jpeg',quality:1});};
async function waitForCareerContent() {
  await evaluate(`new Promise((resolve,reject)=>{
    const ready=()=>document.querySelector('#list-view')?.getAttribute('aria-busy')!=='true';
    if(ready()){resolve();return;}
    const observer=new MutationObserver(()=>{if(ready()){clearTimeout(timer);observer.disconnect();resolve();}});
    const timer=setTimeout(()=>{observer.disconnect();reject(Error('Career content did not finish loading'));},10000);
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-busy']});
  })`);
}
async function navigate(route){
  const loaded=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Load timeout: '+route)),15000);
    events.set('Page.loadEventFired',()=>{clearTimeout(timer);events.delete('Page.loadEventFired');resolve();});
  });
  await run('Page.navigate',{url:base+'/'+route}); await loaded; await settle();await waitForCareerContent();
}
async function clickNavigation(selector) {
  const point=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  const loaded=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Navigation click timeout')),15000);
    events.set('Page.loadEventFired',()=>{clearTimeout(timer);events.delete('Page.loadEventFired');resolve();});
  });
  if (selector === '.lang-link') {
    await evaluate(`(() => {
      const menu=document.querySelector('select.lang-link');
      if(menu.options.length !== 76) throw Error('Website language choices missing');
      menu.value = menu.value==='ko' ? 'en' : 'ko';
      menu.dispatchEvent(new Event('change',{bubbles:true}));
    })()`);
  } else {
    await run('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
    await run('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
  }
  await loaded;await settle();await waitForCareerContent();
}
async function historyBack() {
  let timer;
  const returned=new Promise((resolve,reject)=>{
    timer=setTimeout(()=>reject(Error('History return timeout')),15000);
    events.set('Page.loadEventFired',resolve);
    events.set('Page.frameNavigated',message=>{
      if(!message.params.frame.parentId&&message.params.type==='BackForwardCacheRestore')resolve();
    });
  });
  try {
    await evaluate('history.back()');
    await returned;
    await captureFrame();
    await settle();await waitForCareerContent();
  } finally {
    clearTimeout(timer);events.delete('Page.loadEventFired');events.delete('Page.frameNavigated');
  }
}
try {
  await run('Page.enable');
  if(process.env.COMPANY_VERIFY_ARTIFACT==='1')artifact=await installArtifactFixture(run,events);
  if(new URL(base).hostname==='127.0.0.1') {
    await run('Network.enable');
    await run('Network.setBlockedURLs',{urls:['*www.gstatic.com/firebasejs/*','*firestore.googleapis.com/*','*.firebaseio.com/*']});
  }
  const manifest=JSON.parse(await readFile('dist/layout-manifest.json','utf8'));
  const requested=process.env.COMPANY_VERIFY_ROUTES?.split(',');
  const pages=manifest.filter(p=>p.cards>0&&(!requested||requested.includes(p.route)));
  if(requested&&pages.length!==requested.length)throw Error('Unknown verification route');
  const sweep=[360,390,430,520,600,690,740,767,768,800,820,920,921,1024,1199,1200,1201,1280,1440,1600];
  const viewports=mode==='resize'?[...sweep,...sweep.slice(0,-1).reverse()].map(width=>[width,800]):[[360,800],[740,390],[768,1024],[1024,768],[1440,900],[1920,540]];
  for(const page of ['flows','navigation'].includes(mode) ? [] : pages){
    await navigate(page.route.replace(/index\.html$/,'').replace(/\.html$/,''));
    for(const [width,height] of viewports){
      await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
      // Background/minimized Chrome can defer resize delivery until rendering.
      // Request a real frame before measuring; do not synthesize product events.
      await captureFrame();
      await settle();
      if(process.env.COMPANY_VERIFY_SYNTHETIC_RESIZE==='1') await evaluate('window.dispatchEvent(new Event("resize"))');
      const result=await evaluate(`(()=>{
        const visible=e=>!!e.getClientRects().length;
        const cards=[...document.querySelectorAll('[data-company-card]')].filter(visible);
        const header=document.querySelector('.site-header');
        const actions=[...document.querySelectorAll('[data-company-action]')].filter(visible);
        const overflow=document.documentElement.scrollWidth-innerWidth;
        const ir=document.querySelector('#ir-request-form');
        const badIrEntry=(()=>{
          if(!ir)return false;
          if(!ir.querySelector('.ir-entry'))return !ir.querySelector('a[href^="mailto:"]');
          const input=ir.elements.email, field=input.closest('.ir-field').getBoundingClientRect();
          const action=ir.querySelector('[type=submit]').getBoundingClientRect();
          const dock=ir.closest('.ir-contact-dock');
          const dialog=document.querySelector('#ir-consent-dialog');
          const lead=document.querySelector('#ir-title');
          const deck=ir.closest('.ir-main');
          const trailingSpace=deck && getComputedStyle(deck,'::after');
          return !dock || !deck || (trailingSpace.content!=='none' && parseFloat(trailingSpace.height)>0) ||
            !dialog?.querySelector('#ir-consent') || !lead ||
            document.querySelector('.ir-flow > [data-company-card]')?.id!=='ir-request' ||
            document.querySelectorAll('#ir-request-form').length!==1 ||
            ir.elements.website.getClientRects().length>0 || getComputedStyle(input).borderTopWidth!=='0px' ||
            action.bottom>innerHeight+1 || action.top<0 || field.right>action.left ||
            Math.abs(action.top+action.height/2-field.top-field.height/2)>1 ||
            (innerWidth>=768 && ir.clientWidth>40*parseFloat(getComputedStyle(document.documentElement).fontSize)+1);
        })();
        const badCards=cards.filter(c=>getComputedStyle(c).position!=='sticky'||c.offsetHeight<innerHeight-header.offsetHeight-2).length;
        const smallActions=actions.filter(a=>a.getBoundingClientRect().height<47).length;
        const narrowCards=cards.filter(c=>Math.abs(c.getBoundingClientRect().width-document.querySelector('[data-company-layout]').getBoundingClientRect().width)>2).length;
        const invalidImages=[...document.querySelectorAll('.product-card-media img[src]')].filter(i=>i.complete&&!i.naturalWidth).length;
        const guide=document.querySelector('.creator-document');
        const search=document.querySelector('.creator-search input');
        const magnifier=document.querySelector('.creator-search svg');
        const badCreatorStudioActions=!!guide && (document.querySelectorAll('.creator-document a.creator-button.primary').length!==1 ||
          cards.length!==1 || guide.querySelectorAll('.creator-section').length!==15 ||
          visible(document.querySelector('.creator-contents'))!==(innerWidth>=976) ||
          visible(document.querySelector('.creator-index'))!==(innerWidth<976) ||
          !search || !visible(search) || !magnifier || visible(magnifier)!==(innerWidth>=976) ||
          parseFloat(getComputedStyle(search).paddingInlineStart)<(innerWidth>=976?48:16));
        const values=document.querySelector('.company-core-value-grid');
        const badCoreValueGrid=!!values&&visible(values)&&(values.children.length!==5||getComputedStyle(values).gridTemplateColumns.split(' ').length!==(innerWidth<768?1:3));
        const badContentSurfaces=[...document.querySelectorAll('.info-card,.structure-card,.contact-card,.company-core-value-card,.ir-card,.ir-form-card,.problem-card,.problem-detail-section,.problem-application-form,.technology-section,.technology-card,.stack-card,.quote-card,.ir-step-list li')].filter(n=>!n.matches('[data-company-card]')&&visible(n)).filter(n=>{const s=getComputedStyle(n);return parseFloat(s.borderTopLeftRadius)!==0||s.boxShadow!=='none'||s.backgroundColor!=='rgba(0, 0, 0, 0)'}).length;
        const root=getComputedStyle(document.documentElement);
        const token=name=>{const v=root.getPropertyValue('--npq-type-'+name+'-font-size').trim();if(!/^[0-9.]+(?:rem|px)$/.test(v))throw Error('Unresolved font token: '+name);return parseFloat(v)*(v.endsWith('rem')?parseFloat(root.fontSize):1)};
        const buttonRadius=parseFloat(root.getPropertyValue('--npq-radius-button'));
        if(!Number.isFinite(buttonRadius))throw Error('Unresolved button radius token');
        const mobileIntro=innerWidth<768 && document.querySelector('main[data-company-layout]:is(.announcement-main,[data-company-type="problem-list"],[data-company-type="editorial-list"],[data-company-type="careers"],[data-company-type="form"])');
        const introTitles=mobileIntro?cards.map(card=>card.querySelector('h1,h2')).filter(Boolean):[];
        const headings=[...document.querySelectorAll('[data-company-card] :is(h1,h2,h3)')];
        const badTypography=headings.filter(n=>{
          const nested=n.tagName==='H3'||n.matches('[data-company-component=item-title],.job-title,.company-row-title')||n.tagName==='H2'&&n.closest('.policy-content,.company-privacy-document,.job-row,.detail-section,.info-card,.structure-card,.contact-card,.ir-card,.ir-form-card');
          const role=nested?'title-large':innerWidth<768?'headline-small':'headline-large';
          const rem=parseFloat(root.fontSize);
          const expected=introTitles.includes(n)?Math.min(3.5*rem,Math.max(1.875*rem,1.5*rem+.02*innerWidth)):token(role);
          return Math.abs(parseFloat(getComputedStyle(n).fontSize)-expected)>.2||getComputedStyle(n).fontFamily!==getComputedStyle(document.body).fontFamily;
        }).length;
        const badPadding=cards.filter(c=>{
          if (!mobileIntro) return Math.abs(parseFloat(getComputedStyle(c).paddingTop)-24)>1;
          const h=c.querySelector('h1,h2');
          if (!h) return true;
          const rect=h.getBoundingClientRect(),box=c.getBoundingClientRect();
          const vars=getComputedStyle(c);
          const top=parseFloat(vars.getPropertyValue('--company-space-md'))+
            Math.min(parseFloat(vars.getPropertyValue('--company-space-lg')),Math.max(0,innerHeight*.1-56));
          const side=Math.min(32,Math.max(16,innerWidth*.03))+Math.max(8,innerWidth*.03);
          return Math.abs(rect.top-box.top-top)>1||Math.abs(rect.left-box.left-side)>1||getComputedStyle(h).textAlign!=='start';
        }).length;
        const badControls=actions.filter(a=>Math.abs(parseFloat(getComputedStyle(a).fontSize)-token('title-small'))>.2||Math.abs(parseFloat(getComputedStyle(a).borderTopLeftRadius)-buttonRadius)>1).length;
        const stops=cards.map(c=>({actual:parseFloat(getComputedStyle(c).top),expected:Math.min(header.offsetHeight,innerHeight-c.offsetHeight),height:c.offsetHeight}));
        const badStops=stops.filter(s=>!Number.isFinite(s.actual)||Math.abs(s.actual-s.expected)>2);
        return {overflow,cards:cards.length,badCards,badIrEntry,narrowCards,badTypography,badPadding,badControls,badCreatorStudioActions,badCoreValueGrid,badContentSurfaces,badStops:badStops.length,stopDetails:badStops.slice(0,2),header:header.offsetHeight,smallActions,invalidImages,visibility:document.visibilityState,ready:document.querySelector('[data-company-layout]').classList.contains('company-stack-ready')};
      })()`);
      results.push({route:page.route,width,height,...result});
      if(result.overflow>1||result.badCards||result.badIrEntry||result.narrowCards||result.badTypography||result.badPadding||result.badControls||result.badCreatorStudioActions||result.badCoreValueGrid||result.badContentSurfaces||result.badStops||result.smallActions||result.invalidImages||!result.ready)failures.push(results.at(-1));
    }
    console.log(JSON.stringify({route:page.route,checked:viewports.length,failures:failures.filter(f=>f.route===page.route)}));
  }
  if(mode==='navigation') {
    await run('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    for(const locale of ['', 'en/']) for(const [index,route] of ['company','products/naepopquiz','problems','research','careers','creators','ir','announcement'].entries()) {
      await navigate(locale);
      await clickNavigation('.site-nav a:nth-child('+(index+1)+')');
      const expected='/'+locale+route;
      const entered=await evaluate(`({ok:location.pathname===${JSON.stringify(expected)}&&document.querySelectorAll('.site-nav [aria-current]').length===1})`);
      const loaded=new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('Reload timeout')),15000);
        events.set('Page.loadEventFired',()=>{clearTimeout(timer);events.delete('Page.loadEventFired');resolve();});
      });
      await run('Page.reload');await loaded;await settle();await waitForCareerContent();
      const reloaded=await evaluate(`location.pathname===${JSON.stringify(expected)}&&!!document.querySelector('.company-stack-ready')`);
      await clickNavigation('.lang-link');
      const other=(locale?'':'en/')+route;
      const switched=await evaluate(`location.pathname===${JSON.stringify('/'+other)}&&document.documentElement.lang===${JSON.stringify(locale?'ko':'en')}`);
      await historyBack();
      const returned=await evaluate(`location.pathname===${JSON.stringify(expected)}&&!!document.querySelector('.company-stack-ready')`);
      const result={route:expected,ok:entered.ok&&reloaded&&switched&&returned,entered:entered.ok,reloaded,switched,returned};
      results.push(result);if(!result.ok)failures.push(result);console.log(JSON.stringify(result));
    }
  }
  if(process.env.COMPANY_VERIFY_MODE === 'flows') {
    const check=(name,value)=>{results.push({name,...value});if(!value.ok)failures.push({name,...value});console.log(JSON.stringify(results.at(-1)));};
    for(const locale of ['', 'en/']) {
      for(const [route,width,height,card] of process.env.COMPANY_VERIFY_CAPTURE==='1' ? [['',1440,900],['products/naepopquiz',1440,900],['products/naepopquiz',1440,900,1],['company',1440,900],['research',1440,900],['creators',1024,768],['creators',390,844],['products/naepopquiz',390,844],['products/naepopquiz',390,844,1],['ir',390,844]] : []) {
        await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
        await navigate(locale+route);
        if(card)await evaluate(`document.querySelectorAll('[data-company-card]')[${card}].scrollIntoView({block:'start',behavior:'instant'})`);
        await run('Page.captureScreenshot',{format:'png'}); // Allow lazy artwork to enter the rendered viewport.
        await settle();
        await evaluate(`Promise.all([...document.querySelectorAll('.product-card-media img')].filter(i=>{const r=i.closest('.app-shot').getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).map(i=>new Promise((resolve,reject)=>{
          let observer;const finish=error=>{clearTimeout(timer);observer?.disconnect();i.removeEventListener('load',loaded);i.removeEventListener('error',failed);error?reject(error):resolve();};
          const loaded=()=>finish(i.naturalWidth?null:Error('Product image failed')),failed=()=>finish(Error('Product image failed'));
          const timer=setTimeout(()=>finish(Error('Product image timeout')),8000);
          i.addEventListener('load',loaded);i.addEventListener('error',failed);
          observer=new MutationObserver(()=>{if(i.hasAttribute('src')&&i.complete)loaded()});observer.observe(i,{attributes:true,attributeFilter:['src']});
          if(i.hasAttribute('src')&&i.complete)loaded();
        })))`);
        const shot=await run('Page.captureScreenshot',{format:'png'});
        await writeFile('/tmp/company-layout-'+(locale?'en-':'ko-')+(route.replaceAll('/','-')||'home')+'-'+width+(card?'-card'+card:'')+'.png',Buffer.from(shot.data,'base64'));
      }
      await navigate(locale+'products/naepopquiz');
      await run('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false}); await settle();
      check(locale+'install-open',await evaluate(`(()=>{const a=document.querySelector('.product-install-action');a.focus();a.click();const d=document.querySelector('#app-install-dialog');return {ok:d.open&&d.contains(document.activeElement),open:d.open}})()`));
      for(let index=0;index<5;index++) {
        await run('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
        await run('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
      }
      check(locale+'install-focus-trap',await evaluate(`({ok:document.querySelector('#app-install-dialog').contains(document.activeElement)})`));
      if(process.env.COMPANY_VERIFY_CAPTURE==='1')await writeFile('/tmp/company-layout-'+(locale?'en':'ko')+'-install-dialog.png',Buffer.from((await run('Page.captureScreenshot',{format:'png'})).data,'base64'));
      await run('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      await run('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27}); await settle();
      check(locale+'install-return',await evaluate(`({ok:!document.querySelector('#app-install-dialog').open&&document.activeElement.matches('.product-install-action')&&document.body.style.overflow!=='hidden'})`));
      check(locale+'install-back-button',await evaluate(`(()=>{document.querySelector('.product-install-action').click();document.querySelector('.install-dialog-back').click();return {ok:!document.querySelector('#app-install-dialog').open&&document.activeElement.matches('.product-install-action')}})()`));
      await evaluate('document.querySelector(".product-install-action").click()');
      await run('Input.dispatchMouseEvent',{type:'mousePressed',x:4,y:4,button:'left',clickCount:1});
      await run('Input.dispatchMouseEvent',{type:'mouseReleased',x:4,y:4,button:'left',clickCount:1});await settle();
      check(locale+'install-backdrop',await evaluate(`({ok:!document.querySelector('#app-install-dialog').open&&document.body.style.overflow!=='hidden'})`));
      await run('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await settle();
      check(locale+'mobile-menu',await evaluate(`(()=>{const b=document.querySelector('.menu-toggle');b.click();const open=b.getAttribute('aria-expanded')==='true'&&getComputedStyle(document.querySelector('.site-nav')).display!=='none';b.click();return {ok:open&&b.getAttribute('aria-expanded')==='false'}})()`));
      await run('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await settle();
      await navigate(locale+'research');
      await evaluate('window.scrollTo({top:0,behavior:"instant"})');
      try {
        // Navigation/viewport changes need a rendered hit-test tree before a
        // real wheel event. Never replace this gesture with scripted scrolling.
        await captureFrame();
        await run('Input.dispatchMouseEvent',{type:'mouseMoved',x:800,y:600});
        await run('Input.dispatchMouseEvent',{type:'mouseWheel',x:800,y:600,deltaX:0,deltaY:650});
        await captureFrame(); await settle();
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
      await run('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      check(locale+'reduced-motion',await evaluate('({ok:getComputedStyle(document.documentElement).scrollBehavior==="auto"})'));
      await run('Emulation.setEmulatedMedia',{features:[]});
      await navigate(locale+'layout-missing-page');
      check(locale+'localized-404',await evaluate(`({ok:document.documentElement.lang==='${locale?'en':'ko'}'&&document.querySelectorAll('main').length===1&&document.querySelectorAll('[data-theme-open]').length===1&&!!document.querySelector('[data-company-layout]')})`));
      await navigate(locale+'install');
      check(locale+'localized-install',await evaluate(`({ok:document.documentElement.lang==='${locale?'en':'ko'}'&&document.querySelector('select.lang-link').value==='${locale?'en':'ko'}'&&document.querySelector('select.lang-link').options.length===76})`));
      await navigate(locale+'problems');
      check(locale+'proposal-preserved',await evaluate(`(()=>{const toggle=document.querySelector('[data-problem-application-toggle]');const details=toggle.closest('details');if(details&&!details.open)details.querySelector('summary').click();toggle.click();const panel=document.getElementById(toggle.getAttribute('aria-controls')),f=panel.querySelector('form'),name=f.querySelector('input[name=name]');name.value='Layout check';f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));const error=!!f.querySelector('.problem-intake-status.error')?.textContent;toggle.click();toggle.click();return {ok:error&&name.value==='Layout check'&&!panel.hidden}})()`));
      await navigate(locale+'careers');
      await clickNavigation('#job-list a.job-row[href]');
      check(locale+'career-detail',await evaluate(`({ok:!!new URLSearchParams(location.search).get('job_id')&&[...document.querySelectorAll('.detail-view')].some(v=>!v.hidden)&&!document.body.innerText.includes('job_id:')})`));
      await run('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await settle();
      check(locale+'career-detail-mobile',await evaluate('({ok:document.documentElement.scrollWidth<=innerWidth+1})'));
      await clickNavigation('.detail-view:not([hidden]) .back-link');
      check(locale+'career-return',await evaluate(`({ok:!document.querySelector('#list-view').hidden&&!new URLSearchParams(location.search).has('job_id')})`));
    }
  }
  if(failures.length)process.exitCode=1;
  console.log(JSON.stringify({mode,pages:['flows','navigation'].includes(mode)?undefined:pages.length,checks:results.length,failures:failures.length}));
} catch(error) {
  failures.push({operationError:error.message});process.exitCode=1;console.error(error.message);
} finally {
  if(artifact){await artifact.complete();if(artifact.receipt.failures.length){process.exitCode=1;failures.push({artifactFailures:artifact.receipt.failures});}}
  await writeFile('/tmp/company-layout-'+mode+'-results.json',JSON.stringify({base,captureEnabled:process.env.COMPANY_VERIFY_CAPTURE!=='0',artifact:artifact?.receipt,syntheticResize:process.env.COMPANY_VERIFY_SYNTHETIC_RESIZE==='1',sourceCommit:release.sourceCommit,sourceDirty:release.sourceDirty,results,failures},null,2));
  try {await run('Emulation.clearDeviceMetricsOverride');} catch(error) {console.error('Owned tab cleanup: '+error.message);process.exitCode=1;}
  try {await run('Network.setBlockedURLs',{urls:[]});} catch {}
  ws.close();
}
