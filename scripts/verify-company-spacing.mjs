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

async function checkSurfaces() {
  const errors=[];
  const root=document.documentElement;
  const initial=root.dataset.theme;
  const stage=document.querySelector('.demo-stage');
  const cards=[...document.querySelectorAll('[data-company-card]')].filter(el=>el.getClientRects().length&&!el.hidden);
  const probe=document.createElement('div');
  document.body.append(probe);
  try {
    for(const theme of ['light','dark']){
      root.dataset.theme=theme;
      const colors=['base','alternate'].map(tone=>{
        probe.style.backgroundColor='var(--company-card-'+tone+')';
        return getComputedStyle(probe).backgroundColor;
      });
      if(colors[0]===colors[1])errors.push('missing palette '+theme);
      function check(el,i){
        const css=getComputedStyle(el);
        if(css.backgroundColor!==colors[i%2]||css.backgroundImage!=='none')
          errors.push([theme,i,el.id,css.backgroundColor,colors[i%2]]);
      }
      cards.forEach(check);
      if(stage){
        const anchors=document.querySelectorAll('.demo-anchor');
        if(anchors.length!==5)errors.push('product chapters');
        for(const i of [0,1,2,3,4,3,2,1,0]){
          anchors[i].scrollIntoView({behavior:'instant',block:'start'});
          window.dispatchEvent(new Event('scroll'));
          if(Number(stage.dataset.companyStep)!==i)errors.push('product step '+i+' got '+stage.dataset.companyStep);
          check(stage,i);
        }
      }
    }
  } finally {
    probe.remove();
    root.dataset.theme=initial;
  }
  return errors;
}
const typography=process.argv.includes('--typography');
// A heading can fit its box while a word breaks across two lines.
function inspectHeadings(){
  const issues=[];
  for(const heading of document.querySelectorAll('main h1, main h2, main .company-row-title')){
    if(!heading.getClientRects().length)continue;
    if(heading.scrollWidth>heading.clientWidth+1 && heading.clientWidth)issues.push('heading overflow');
    const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
    const range=document.createRange();
    while(walker.nextNode()){
      const node=walker.currentNode;
      for(const match of node.data.matchAll(/[A-Za-z]{3,}/g)){
        range.setStart(node,match.index);
        range.setEnd(node,match.index+match[0].length);
        const rows=new Set([...range.getClientRects()].filter(r=>r.width).map(r=>Math.round(r.top)));
        if(rows.size>1)issues.push('split word '+match[0]);
      }
    }
  }
  const statement=document.querySelector('#company-freedom-statement');
  if(statement){
    const size=node=>parseFloat(getComputedStyle(node).fontSize);
    if(size(statement)>44 || size(statement.nextElementSibling)<17)issues.push('statement hierarchy');
  }
  return issues;
}
const headers=new Map();
const release=await verificationRelease();const results=[],failures=[];let fixture;
const base='https://company-dev.netmelonai.com';
async function navigate(route){const loaded=new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Load timeout')),15000);events.set('Page.loadEventFired',()=>{clearTimeout(t);events.delete('Page.loadEventFired');resolve()})});await run('Page.enable');await run('Page.navigate',{url:base+'/'+route});await loaded;await evaluate('document.fonts.ready')}
try {
 await run('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 if(process.env.COMPANY_VERIFY_ARTIFACT==='1')fixture=await installArtifactFixture(run,events);
 await run('Network.enable');await run('Network.setBlockedURLs',{urls:['*www.gstatic.com/firebasejs/*','*firestore.googleapis.com/*','*.firebaseio.com/*','https://company-dev.netmelonai.com/cdn-cgi/rum*']});
 for(const width of (typography?[320,390,768,899,900,1200,1201,1440,1920,2560]:[1440,390]))for(const locale of ['', 'en/'])for(const route of ['', 'company','products/naepopquiz','problems','research','ir','careers','creators','announcement']){
  await run('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});await navigate(locale+route);
  await evaluate(`new Promise((resolve,reject)=>{const n=document.querySelector('#list-view');if(!n||n.getAttribute('aria-busy')!=='true'){resolve();return}const t=setTimeout(()=>{o.disconnect();reject(Error('Career readiness timeout'))},10000);const o=new MutationObserver(()=>{if(n.getAttribute('aria-busy')!=='true'){clearTimeout(t);o.disconnect();resolve()}});o.observe(n,{attributes:true,attributeFilter:['aria-busy']})})`);
  const surfaces=await evaluate('('+checkSurfaces.toString()+')()');
  if(surfaces.length)failures.push({route:locale+route,width,surfaces});
  const issues=await evaluate('('+inspectHeadings.toString()+')()');
  if(issues.length)failures.push({route:locale+route,width,issues});
  const header=await evaluate(`document.fonts.ready.then(()=>['.site-header','.brand','.site-nav a','.menu-toggle','header .product-install-action'].map(selector=>{
    const rect=document.querySelector(selector)?.getBoundingClientRect();
    return rect?[rect.x,rect.y,rect.width,rect.height].map(Math.round):null;
  }))`);
  const key=locale+width;
  if(!route)headers.set(key,header);
  if(!header.at(-1)?.[2]||JSON.stringify(header)!==JSON.stringify(headers.get(key)))failures.push({route,width,locale,header});
  if(route==='products/naepopquiz'){
    const product=await evaluate(`[document.querySelectorAll('.demo-stage .device-frame').length,document.querySelectorAll('.demo-stage video').length,document.querySelectorAll('.demo-text .selected').length,document.documentElement.scrollWidth<=innerWidth]`);
    if(JSON.stringify(product)!=='[1,5,1,true]')failures.push({route,width,locale,product});
  }
  const cards=await evaluate(`(()=>{const visible=n=>!!n.getClientRects().length;return [...document.querySelectorAll('[data-company-card]')].filter(visible).map((card,index)=>{const c=card.getBoundingClientRect(),s=getComputedStyle(card),h=[...card.querySelectorAll('h1,h2')].find(visible);if(!h)return {index,missingHeading:true};const r=h.getBoundingClientRect();const p=h.nextElementSibling;const eyebrow=h.previousElementSibling;const first=eyebrow&&visible(eyebrow)&&eyebrow.matches('[data-company-component="eyebrow"]')?eyebrow:h;const lead=p?.matches('p')&&visible(p)&&!p.matches('[data-company-component="eyebrow"]')?p:null;return {index,font:getComputedStyle(h).fontSize,inset:parseFloat(s.paddingTop),height:c.height,centerY:(r.top+r.bottom)/2-c.top,className:card.className,title:h.textContent.trim().replace(/\s+/g,' ').slice(0,70),titleY:r.top-c.top,titleX:r.left-c.left,firstY:first.getBoundingClientRect().top-c.top,gutter:parseFloat(s.paddingLeft),eyebrowGap:first!==h?r.top-first.getBoundingClientRect().bottom:null,leadGap:lead?lead.getBoundingClientRect().top-r.bottom:null,align:getComputedStyle(h).textAlign,overflow:document.documentElement.scrollWidth>innerWidth+1}})})()`);
  if(route!=='products/naepopquiz'&&!cards.length)failures.push({route,width,locale,missingCards:true});
  if(route==='careers' && cards.length!==3)failures.push({route,width,locale,expectedCareerCards:3});
  if(route==='creators'){
    if(!locale && await evaluate("/학습|연습/.test(document.querySelector('main').textContent)"))
      failures.push({route,width,locale,legacyCreatorCopy:true});
    if(cards.length!==1)failures.push({route,width,locale,expectedGuideCards:1});
    const guide=await evaluate(`(()=>{
      const box=selector=>document.querySelector(selector).getBoundingClientRect();
      const card=box('[data-company-card]'),tools=box('.creator-tools'),article=box('.creator-document'),title=box('.creator-document h1');
      return {top:tools.top-card.top,left:tools.left-card.left,gap:article.top-tools.bottom,
        titleY:title.top-article.top,titleX:title.left-article.left};
    })()`);
    const padding=width<768?0:Math.min(64,Math.max(32,width*.05))+1;
    if(Math.abs(guide.top-25)>1 || Math.abs(guide.left-cards[0]?.gutter)>1 ||
      Math.abs(guide.gap-(width<768?0:16))>1 || Math.abs(guide.titleX-padding)>1 ||
      Math.abs(guide.titleY-(width<768?21:padding))>1)failures.push({route,width,locale,guide});
  }
  for(const card of cards){
   const errors=[];
   if((route==='research'||route==='careers')&&card.font!==cards[0].font)errors.push('inconsistent section title');
   if(card.missingHeading||card.overflow)errors.push('missing heading/overflow');
   const story=route===''||route==='company';
   if(story){
    if(card.font!==cards[0].font)errors.push('story display size');
    if(card.titleY<0||card.centerY>card.height)errors.push('title outside card');
    if(route==='company'&&Math.abs(card.titleX-cards[0].titleX)>1)errors.push('company title alignment');
   } else if(route==='creators'){
    if(Math.abs(card.inset-24)>1)errors.push('guide toolbar inset');
   } else if(Math.abs(card.firstY-card.inset)>1||Math.abs(card.inset-45)>1)errors.push('first content inset');
   if(card.eyebrowGap!==null&&Math.abs(card.eyebrowGap-8)>1)errors.push('label-title gap');
   if(card.leadGap!==null&&!(route==='company'&&width>=900)&&Math.abs(card.leadGap-16)>1)errors.push('title-lead gap');
   const centered=route===''||route==='company'&&card.index===0;
   if(!centered&&route!=='creators'&&Math.abs(card.titleX-card.gutter)>1)errors.push('nested horizontal inset');
   if(errors.length)failures.push({route:locale+route,width,...card,errors});
  }
  results.push({route:locale+route,width,cards});
  if(!typography&&!locale&&['company','problems','ir','creators','announcement'].includes(route))await writeFile('/tmp/company-spacing-'+(process.env.COMPANY_VERIFY_LIVE==='1'?'live':'artifact')+'-'+route+'-'+width+'.png',Buffer.from((await run('Page.captureScreenshot',{format:'png'})).data,'base64'));
 }
}finally{
 await run('Emulation.setEmulatedMedia',{features:[]});
 if(fixture)await fixture.complete();await run('Network.setBlockedURLs',{urls:[]});await run('Emulation.clearDeviceMetricsOverride');await run('Page.navigate',{url:base+'/'});ws.close();
}
if(fixture?.receipt.failures.length)failures.push({fixtureErrors:fixture.receipt.failures});
await writeFile('/tmp/company-spacing-'+(process.env.COMPANY_VERIFY_LIVE==='1'?'live':'artifact')+'-results.json',JSON.stringify({release,results,failures,fixture:fixture?.receipt},null,2)+'\n');
console.log(JSON.stringify({conditions:results.length,cards:results.reduce((n,r)=>n+r.cards.length,0),failures}));if(failures.length)process.exitCode=1;
