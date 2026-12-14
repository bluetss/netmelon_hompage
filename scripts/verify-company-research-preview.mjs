import {readFile,writeFile} from 'node:fs/promises';
const release=JSON.parse(await readFile('dist/release-manifest.json','utf8'));

const endpoint=process.env.NPQ_BROWSER_CDP_ENDPOINT;
if(!endpoint)throw Error('Managed browser required');
const {webSocketDebuggerUrl}=await(await fetch(endpoint+'/json/version')).json();
const ws=new WebSocket(webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
let sequence=0;const pending=new Map(),events=new Map();
ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id)}else events.get(m.method)?.(m)};
function call(method,params={},sessionId){return new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'))},15000);pending.set(id,m=>{clearTimeout(timer);m.error?reject(Error(m.error.message)):resolve(m.result)});ws.send(JSON.stringify({id,method,params,sessionId}))})}
const {targetInfos}=await call('Target.getTargets');
const openerId=process.env.NPQ_BROWSER_TARGET_ID;if(!openerId)throw Error('Exact owned validation tab required');
const current=targetInfos.find(t=>t.targetId===openerId);
const targetId=current&&new URL(current.url).origin==='https://company-dev.netmelonai.com'?openerId:(await call('Target.createTarget',{url:'https://company-dev.netmelonai.com/research',background:true})).targetId;
const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
const run=(method,params={})=>call(method,params,sessionId);
async function evaluate(expression){const r=await run('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
async function navigate(url){const loaded=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Load timeout')),15000);events.set('Page.loadEventFired',()=>{clearTimeout(timer);events.delete('Page.loadEventFired');resolve()})});await run('Page.enable');await run('Page.navigate',{url});await loaded}

import {installArtifactFixture} from './company-artifact-fixture.mjs';
const base='https://sp-19e46249f1cbe125---naepopquiz-flask-server-dev-35a6o6rmiq-uc.a.run.app';
const publicResults=[];
const artifact=await installArtifactFixture(run,events,{researchResponse:async({locale})=>{
 const response=await fetch(base+'/web-cms/public/company-research?locale='+locale,{signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('Real Preview API HTTP '+response.status);
 const published=await response.json();
 if(published.locale!==locale||!published.sourceVersionId.startsWith('research_'+locale+'_'))throw Error('Real publication identity mismatch');
 publicResults.push({locale,sourceHash:published.sourceHash,sourceVersionId:published.sourceVersionId});return {published};
}});
const results=[];
try{
 await run('Page.enable');await run('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 for(const locale of ['ko','en']){
  await navigate('https://company-dev.netmelonai.com/'+(locale==='en'?'en/':'')+'research');
  // A real background page is initially hidden. Exercise the documented visibility
  // event with focus emulation, not an activated window or a synthetic visibility flag.
  await run('Emulation.setFocusEmulationEnabled',{enabled:true});
  const value=await evaluate("new Promise((resolve,reject)=>{const result=()=>{const main=document.querySelector('main');return main?.dataset.researchVersion?{version:main.dataset.researchVersion,hash:main.dataset.researchHash,papers:document.querySelectorAll('[data-research-paper]').length,cards:document.querySelectorAll('[data-company-card]').length}:null};if(result()){resolve(result());return}const observer=new MutationObserver(()=>{if(result()){clearTimeout(timer);observer.disconnect();resolve(result())}});const timer=setTimeout(()=>{observer.disconnect();reject(Error('Live publication display timeout'))},15000);observer.observe(document.documentElement,{attributes:true,childList:true,subtree:true})})");
  if(value.papers!==59||value.cards!==10||!value.version.startsWith('research_'+locale+'_')||value.hash!==publicResults.at(-1)?.sourceHash)throw Error('Displayed publication readback mismatch');
  results.push({locale,...value});
 }
 console.log(JSON.stringify({scope:'local-company-artifact-with-live-preview-public-api',targetId,results,publicResults}));
}catch(error){results.push({error:error.message});console.error(error.message);process.exitCode=1}
finally{await artifact.complete();await run('Emulation.clearDeviceMetricsOverride');await run('Emulation.setFocusEmulationEnabled',{enabled:false});await run('Network.setBlockedURLs',{urls:[]});ws.close();await writeFile('/tmp/company-research-live-preview-results.json',JSON.stringify({scope:'local-company-artifact-with-live-preview-public-api',targetId,results,publicResults,fixture:artifact.receipt},null,2))}
