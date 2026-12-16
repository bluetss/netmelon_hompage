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
let mode, reads=0, profileReads=0;
const fixture=await installArtifactFixture(run,events,{profileResponse(locale){
  profileReads++;
  if(mode==="retry" && profileReads===1)return {status:503};
  const meta={sourceVersionId:"published-"+locale,publishedAt:"2030-01-01T00:00:00Z"};
  const identity={freedomStatement:"<b>Headline</b>",companyIntroBody:"Intro",mission:"Mission text",vision:"Vision text"};
  const coreValues=Array.from({length:5},(_,i)=>({key:"v"+i,title:"Value "+i,body:"Description "+i,order:i}));
  if(locale==="ko")return {...meta,identity,coreValues};
  const fields=Object.entries(identity).map(([key,targetText])=>({fieldPath:"identity."+key,targetText,status:"published"}));
  for(const v of coreValues)for(const key of ["title","body"])fields.push({fieldPath:"coreValues."+v.key+"."+key,targetText:v[key],status:"reviewed"});
  return {targetLocale:"en",routes:[{routeId:"company.overview",...meta,fields}]};
},historyResponse(seed){
  reads++;
  if(mode==="missing")return {status:404};
  if(mode==="retry" && reads===1)return {};
  if(mode==="long")seed.events=Array.from({length:20},(_,i)=>({...seed.events[0],id:"sample-"+i,year:String(2000+i),month:"5",text:"<b>Example</b>"}));
  return seed;
}});
try {
  await run("Emulation.setFocusEmulationEnabled",{enabled:true});
  // Keep synthetic milestones out of the managed profile.
  let isolatedStorage;
  const snapshots = new Map();
  for(const width of [320,768,1024,1440,390,375,412])for(const route of ["company","en/company"]){
    reads=0;profileReads=0;
    mode=width===320?"retry":width===768?"long":width===1024?"missing":"seed";
    await run("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
    if (isolatedStorage) await run("Page.removeScriptToEvaluateOnNewDocument",isolatedStorage);
    const simulate=width===375||width===412;
    const previous=width===1024||simulate ? snapshots.get(route) : null;
    isolatedStorage=await run("Page.addScriptToEvaluateOnNewDocument",{source:`
      const memory = new Map(${JSON.stringify(previous||[])});
      Object.defineProperty(window,'localStorage',{value:{
        getItem:k=>memory.get(k)??null,
        setItem:(k,v)=>{if(innerWidth===390)throw Error('Storage disabled');memory.set(k,v)}
      }});
      window.historyTestEntries=()=>[...memory];
      if(${simulate}){
        const original=window.fetch;
        window.fetch=async (url,...args)=>{
          if(!String(url).includes('/web-cms/public/company-history?'))return original(url,...args);
          if(innerWidth===375)throw new DOMException('Timeout','TimeoutError');
          return new Response('',{status:503});
        };
      }
    `});
    await navigate(route);
    const profile=await evaluate(`new Promise((resolve,reject)=>{
      const main=document.querySelector("main"),heading=main.querySelector("#company-freedom-statement");
      const timer=setTimeout(()=>reject(Error("No company profile response")),8000);
      const inspect=()=>{
        const retry=main.querySelector(".company-profile-status button");
        if(retry){
          if(!heading.textContent||main.dataset.profileVersion)reject(Error("Lost static content"));
          retry.click();return;
        }
        if(!main.dataset.profileVersion)return;
        observer.disconnect();clearTimeout(timer);
        resolve(heading.textContent==="<b>Headline</b>"&&!heading.querySelector("b")
          &&main.querySelector(".overview-copy").textContent==="Intro"
          &&main.querySelector("#company-detail-mission").textContent==="Mission text"
          &&main.querySelector("#company-detail-vision").textContent==="Vision text"
          &&main.querySelector(".company-core-value-card h3").textContent==="Value 0"
          &&main.dataset.profileVersion==="published-"+document.documentElement.lang.slice(0,2));
      };
      const observer=new MutationObserver(inspect);
      observer.observe(main,{childList:true,subtree:true});
      inspect();
    })`);
    if(!profile||profileReads!==(mode==="retry"?2:1))throw Error("Profile mismatch "+profileReads);
    const result=await evaluate(`new Promise((resolve,reject)=>{
      const list=document.querySelector(".company-history-list");
      const timer=setTimeout(()=>reject(Error("No history response "+list.outerHTML.slice(0,200)+" "+list.closest("#history").getBoundingClientRect().top+" "+scrollY)),8000);
      const inspect=()=>{
        if(list.hasAttribute("aria-busy"))return;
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
    console.log(width,route,simulate?(width===375?'timeout':'503'):mode,reads,result);
    if(width===768)snapshots.set(route,await evaluate('window.historyTestEntries()'));
    const long=simulate||mode==="long"||mode==="missing";
    if(result.source!==(simulate||mode==="missing"?"last-public":mode==="retry"?"previous-public":"cms")||reads!==(simulate?0:1)||result.events!==(long?20:4)||result.years!==(long?20:3)||result.clipped||result.boxed||result.unsafe||result.overflow)process.exitCode=1;
  }
  if(fixture.receipt.failures.length)throw Error(JSON.stringify(fixture.receipt.failures));
}finally{
  await fixture.complete();await run("Emulation.setFocusEmulationEnabled",{enabled:false});await run("Emulation.clearDeviceMetricsOverride");await run("Page.navigate",{url:"about:blank"});ws.close();
}
