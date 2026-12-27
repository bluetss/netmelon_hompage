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
  const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},15000);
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
async function navigate(route){const loaded=new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Load timeout')),15000);events.set('Page.loadEventFired',()=>{clearTimeout(t);events.delete('Page.loadEventFired');resolve()})});await run('Page.enable');await run('Page.navigate',{url:base+'/'+route});await loaded;await evaluate('document.fonts.ready')}
const live=process.argv.includes('--live');
const fixture=live?null:await installArtifactFixture(run,events);
function exercise(product,simulateRefresh){
  const origin=document.querySelector('header .install-origin');
  const link=origin.querySelector('a');
  const scroll=top=>{
    scrollTo({top,behavior:'instant'});
    dispatchEvent(new Event('scroll'));
  };
  const dock=()=>document.querySelector('[data-install-dock]');
  if(!product){
    const links=[...document.querySelectorAll('.archive-grid nav a')];
    const picker=document.querySelector('.research-picker select');
    const mobile=innerWidth<900;
    const responsive=picker?.options.length===links.length&&
      !!picker.offsetWidth===mobile&&!!links[0].offsetWidth!==mobile;
    if(mobile){
      picker.selectedIndex=links.length-1;
      picker.dispatchEvent(new Event('change'));
    }else links.at(-1).click();
    const jumped=location.hash===links.at(-1).hash;
    link.click();
    const dialog=document.querySelector('#app-install-dialog');
    const open=dialog.open;
    dialog.querySelector('.install-dialog-back').click();
    return {responsive,jumped,open,closed:!dialog.open,header:link.parentElement===origin,
      topics:links.length===8&&links.every(a=>document.getElementById(a.hash.slice(1))),
      applications:document.querySelectorAll('.paper-use').length===60,
      fits:document.documentElement.scrollWidth<=innerWidth};
  }
  const card=document.querySelector('.demo-track');
  const result={};
  scroll(card.getBoundingClientRect().top+scrollY+(product?200:-80));
  result.moved=link.parentElement===dock();
  result.single=document.querySelectorAll('header a.product-install-action,main a.product-install-action').length===1;
  result.noDuplicate=product||card.querySelectorAll('a,button').length===1;
  if(!product&&simulateRefresh){
    dock().replaceWith(dock().cloneNode(false));
    document.querySelector('main').dispatchEvent(new Event('company:content-updated'));
    result.refresh=link.parentElement===dock();
  }
  link.click();
  const dialog=document.querySelector('#app-install-dialog');
  result.open=dialog.open;
  dialog.querySelector('.install-dialog-back').click();
  result.closed=!dialog.open;
  scroll(document.documentElement.scrollHeight);
  result.footer=link.parentElement===origin;
  scroll(0);
  result.home=link.parentElement===origin;
  return result;
}
try{
 await run('Emulation.setFocusEmulationEnabled',{enabled:true});
 for(const width of [390,820,1440])for(const prefix of ['','en/'])for(const route of process.argv.includes('--research-only')?['research']:['research','products/naepopquiz']){
  await run('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
  await navigate(prefix+route+'?lang='+(prefix?'en':'ko'));
  if(route==='research')await evaluate(`new Promise((resolve,reject)=>{
    const main=document.querySelector('main');
    if(main.dataset.researchVersion)return resolve();
    const t=setTimeout(()=>reject(Error('Research CMS not loaded')),12000);
    const obs=new MutationObserver(()=>{if(main.dataset.researchVersion){clearTimeout(t);obs.disconnect();resolve()}});
    obs.observe(main,{attributes:true,attributeFilter:['data-research-version']});
  })`);
  const result=await evaluate('('+exercise.toString()+')('+(route!=='research')+','+(!live)+')');
  const failed=Object.keys(result).filter(key=>!result[key]);
  if(failed.length)process.exitCode=1;
  console.log(width,prefix+route,failed.length?failed:'OK');
 }
 if(live)console.log(await evaluate("fetch('/release-manifest.json',{cache:'no-store'}).then(r=>r.json()).then(m=>m.sourceCommit)"));
}finally{
 if(fixture)await fixture.complete();
 await run('Emulation.clearDeviceMetricsOverride');
 await run('Emulation.setFocusEmulationEnabled',{enabled:false});
 await run('Page.navigate',{url:live?base+'/research':'about:blank'});
 ws.close();
}
