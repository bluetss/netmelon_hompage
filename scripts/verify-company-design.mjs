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

const release=await verificationRelease();
const evidence=[];
const failures=[];
const check=(name,data)=>{evidence.push({name,...data});if(!data.ok)failures.push({name,...data});};
const base=process.env.COMPANY_VERIFY_ORIGIN||'http://127.0.0.1:4174';
let artifact;
const capture=async()=>{if(process.env.COMPANY_VERIFY_CAPTURE!=='0')await run('Page.captureScreenshot',{format:'jpeg',quality:1});};
async function navigate(route) {
  const loaded=new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Load timeout: '+route)),15000);events.set('Page.loadEventFired',()=>{clearTimeout(t);events.delete('Page.loadEventFired');resolve()})});
  await run('Page.navigate',{url:base+'/'+route});await loaded;
  await evaluate('document.fonts.ready.then(()=>true)');
  await capture();
}
try {
  await run('Page.enable');await run('Network.enable');
  if(process.env.COMPANY_VERIFY_ARTIFACT==='1')artifact=await installArtifactFixture(run,events);
  await run('Network.setBlockedURLs',{urls:['*www.gstatic.com/firebasejs/*','*firestore.googleapis.com/*','*.firebaseio.com/*']});
  // Development catalog is intentionally absent from the published site.
  if(process.env.COMPANY_VERIFY_LIVE!=='1')for(const width of [320,1440]) for(const locale of ['ko','en']) {
    await run('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    await navigate('__design/'+locale);
    for(const theme of ['light','dark']) {
      await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);
      check(`catalog-${locale}-${width}-${theme}`,await evaluate(`(()=>{const values=document.querySelector('.company-core-value-grid');const titles=[...document.querySelectorAll('[data-company-component="item-title"]')];return {ok:document.documentElement.scrollWidth<=innerWidth+1&&titles.every(n=>parseFloat(getComputedStyle(n).fontSize)===22)&&getComputedStyle(values).gridTemplateColumns.split(' ').length===(innerWidth<768?1:3),overflow:document.documentElement.scrollWidth-innerWidth,titles:titles.length,states:document.querySelectorAll('[data-fixture-state]').length}})()`));
    }
  }
  for(const route of ['company','en/company','research','en/research','products/naepopquiz','en/products/naepopquiz','ir','en/ir']) {
    await run('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
    await run('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await navigate(route);
    check(route+'-reduced-motion',await evaluate(`(()=>{const cards=[...document.querySelectorAll('[data-company-card]')];return {ok:cards.every(n=>getComputedStyle(n).position==='relative'&&parseFloat(getComputedStyle(n).marginBottom)===0)&&getComputedStyle(document.querySelector('main'),'::after').height==='0px',cards:cards.length}})()`));
    await run('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    await run('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await run('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    check(route+'-keyboard-flow',await evaluate(`({ok:document.body.classList.contains('company-keyboard-navigation')&&[...document.querySelectorAll('[data-company-card]')].every(n=>getComputedStyle(n).position==='relative')})`));
    await evaluate(`document.querySelector('footer').scrollIntoView({block:'end',behavior:'instant'})`);
    await capture();
    check(route+'-footer',await evaluate(`({ok:document.querySelector('footer').getBoundingClientRect().bottom<=innerHeight+2})`));
  }
  await run('Emulation.setScriptExecutionDisabled',{value:true});
  for(const route of ['company','research','products/naepopquiz','creators','ir','data-deletion','en/data-deletion']) {
    await navigate(route);
    // The publisher's deletion document has an h3 title. Preserve its authored
    // hierarchy and separately require the actual body below, not an empty shell.
    check(route+'-no-script',await evaluate(`({ok:!!document.querySelector('h1,h2,h3')?.textContent.trim()&&[...document.querySelectorAll('[data-company-card]')].every(n=>getComputedStyle(n).position==='relative')&&document.documentElement.scrollWidth<=innerWidth+1,images:[...document.querySelectorAll('noscript')].length})`));
    check(route+'-native-navigation',await evaluate(`({ok:[...document.querySelectorAll('.site-nav a')].every(n=>!!n.getClientRects().length)&&[...document.querySelectorAll('form')].every(n=>!n.getClientRects().length)&&!!document.querySelector('footer a[href^="mailto:"]')})`));
    if(route.includes('data-deletion'))check(route+'-static-document',await evaluate(`({ok:document.querySelector('#policy-content').textContent.trim().length>100})`));
    if(route==='products/naepopquiz')check(route+'-no-script-image',await evaluate(`(()=>{const placeholders=[...document.querySelectorAll('img[data-site-src]')];const actual=document.querySelector('.product-card-media noscript img');return {ok:placeholders.every(n=>!n.getClientRects().length)&&!!actual?.naturalWidth&&actual.getBoundingClientRect().top<innerHeight,hiddenPlaceholders:placeholders.filter(n=>!n.getClientRects().length).length,actualTop:actual?.getBoundingClientRect().top}})()`));
  }
  if(failures.length)process.exitCode=1;
  console.log(JSON.stringify({checks:evidence.length,passed:!failures.length,failures}));
}catch(error){failures.push({operationError:error.message});process.exitCode=1;console.error(error.message)}finally{
  if(artifact){await artifact.complete();if(artifact.receipt.failures.length){process.exitCode=1;console.error(JSON.stringify(artifact.receipt.failures));}}
  await run('Emulation.setScriptExecutionDisabled',{value:false});
  await run('Emulation.setEmulatedMedia',{features:[]});
  await run('Emulation.clearDeviceMetricsOverride');
  await run('Network.setBlockedURLs',{urls:[]});
  await writeFile('/tmp/company-design-browser-results.json',JSON.stringify({sourceCommit:release.sourceCommit,sourceDirty:release.sourceDirty,captureEnabled:process.env.COMPANY_VERIFY_CAPTURE!=='0',artifact:artifact?.receipt,evidence,failures},null,2)+'\n');ws.close();
}
