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
let mode, reads=0;
const fixture=await installArtifactFixture(run,events,{historyResponse(seed){
  reads++;
  if(mode==="missing")return {status:404};
  if(mode==="retry" && reads===1)return {};
  if(mode==="long")seed.events=Array.from({length:20},(_,i)=>({...seed.events[0],id:"sample-"+i,year:String(2000+i),month:"5",text:"<b>Example</b>"}));
  return seed;
}});
try {
  await run("Emulation.setFocusEmulationEnabled",{enabled:true});
  for(const width of [320,768,1024,1440])for(const route of ["company","en/company"]){
    reads=0;
    mode=width===320?"retry":width===768?"long":width===1024?"missing":"seed";
    await run("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
    await navigate(route);
    const result=await evaluate(`new Promise((resolve,reject)=>{
      const list=document.querySelector(".company-history-list");
      const timer=setTimeout(()=>reject(Error("No history response "+list.outerHTML.slice(0,200)+" "+list.closest("#history").getBoundingClientRect().top+" "+scrollY)),8000);
      const inspect=()=>{
        const retry=list.querySelector("button:not(:disabled)");
        if(retry){retry.click();return}
        const items=list.querySelectorAll(".history-events p");
        if(!items.length)return;
        clearTimeout(timer);
        const first=list.firstElementChild,last=items[items.length-1];
        resolve({source:list.dataset.source,events:items.length,years:list.children.length,overflow:document.documentElement.scrollWidth>innerWidth+1,
          clipped:last.getBoundingClientRect().bottom>list.closest("#history").getBoundingClientRect().bottom+1,
          boxed:getComputedStyle(first).borderRadius!=="0px",unsafe:!!list.querySelector("b"),
          columns:getComputedStyle(first).gridTemplateColumns});
      };
      list.addEventListener("company:content-updated",inspect);
      list.closest("#history").scrollIntoView({behavior:"instant"});
      inspect();
    })`);
    console.log(width,route,mode,reads,result);
    if(result.source!==(mode==="missing"?"previous-public":"cms")||reads!==(mode==="retry"?2:1)||result.events!==(mode==="long"?20:4)||result.years!==(mode==="long"?20:3)||result.clipped||result.boxed||result.unsafe||result.overflow)process.exitCode=1;
  }
  if(fixture.receipt.failures.length)throw Error(JSON.stringify(fixture.receipt.failures));
}finally{
  await fixture.complete();await run("Emulation.setFocusEmulationEnabled",{enabled:false});await run("Emulation.clearDeviceMetricsOverride");await run("Page.navigate",{url:"about:blank"});ws.close();
}
