// Browser-test response fixture, never a server/Hosting deployment. GET only,
// exact public company staging origin, local dist only, bounded request count.
import {createHash} from 'node:crypto';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
export function artifactPath(url,root=path.resolve('dist')) {
  const parsed=new URL(url);
  if(parsed.origin!=='https://company-dev.netmelonai.com')throw Error('Fixture origin mismatch');
  const pathname=decodeURIComponent(parsed.pathname);
  if(pathname.startsWith('/__/')||pathname.includes('\\')||pathname.split('/').includes('..'))throw Error('Protected or invalid fixture path');
  const result=path.resolve(root,'.'+pathname);
  if(result!==root&&!result.startsWith(root+path.sep))throw Error('Fixture path escapes artifact');
  return result;
}
export async function installArtifactFixture(run,events,{researchResponse,historyResponse,voiceResponse,profileResponse}={}) {
  const root=path.resolve('dist');
  await run('Network.enable');
  await run('Network.setBlockedURLs',{urls:['https://company-dev.netmelonai.com/cdn-cgi/rum*','*www.gstatic.com/firebasejs/*','*firestore.googleapis.com/*','*.firebaseio.com/*']});
  const receipt={kind:'local-build-network-fixture',origin:'https://company-dev.netmelonai.com',requests:0,limit:2500,blockedTelemetry:0,failures:[]};
  const types={'.mp4':'video/mp4','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf'};
  events.set('Fetch.requestPaused',message=>{
    const {requestId,request}=message.params;
    void(async()=>{
      // Fetch interception can observe an already queued CDN beacon before
      // Network.setBlockedURLs. Block this exact telemetry path without sending it.
      if(request.method==='POST' && new URL(request.url).pathname==='/cdn-cgi/rum') {
        receipt.blockedTelemetry++;
        await run('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});
        return;
      }
      if(request.method==='GET' && new URL(request.url).pathname==='/web-cms/public/voice-policy') {
        const seed=JSON.parse(await readFile(path.resolve('data/voice-schedule.json'),'utf8'));
        seed.advancedPlayback=seed.advancedPlayback.filter(c=>!seed.androidDebugOnly.includes(c));
        const body=Buffer.from(JSON.stringify(voiceResponse ? voiceResponse(seed) : seed)).toString('base64');
        await run('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body});
        return;
      }
      if(request.method==='GET' && new URL(request.url).pathname==='/company/public-overview') {
        const locale=new URL(request.url).searchParams.get('locale');
        if(!['ko','en'].includes(locale))throw Error('Profile fixture locale mismatch');
        const data=profileResponse ? profileResponse(locale) : {isDefault:true};
        const body=Buffer.from(JSON.stringify(data)).toString('base64');
        await run('Fetch.fulfillRequest',{requestId,responseCode:data.status||200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body});
        return;
      }
      if(request.method==='GET' && new URL(request.url).pathname==='/web-cms/public/company-history') {
        const locale=new URL(request.url).searchParams.get('locale');
        if(!['ko','en'].includes(locale)) throw Error('History fixture locale mismatch');
        const seed=JSON.parse(await readFile(path.resolve("data/company-history."+locale+".json"),"utf8"));
        const data=historyResponse ? historyResponse(seed) : seed;
        if(data?.status===404){
          await run('Fetch.fulfillRequest',{requestId,responseCode:404,body:''});return;
        }
        const body=Buffer.from(JSON.stringify(data)).toString("base64");
        await run('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body});
        return;
      }
      if(request.method==='GET' && new URL(request.url).pathname==='/web-cms/public/company-research') {
        const locale=new URL(request.url).searchParams.get('locale');
        if(!['ko','en'].includes(locale))throw Error('Research fixture locale mismatch');
        let snapshot=JSON.parse(await readFile(path.resolve('data/company-research.'+locale+'.json'),'utf8'));
        const override=researchResponse?await researchResponse({snapshot,locale,request}):null;
        if(override?.status){await run('Fetch.fulfillRequest',{requestId,responseCode:override.status,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from('{}').toString('base64')});return}
        if(override?.snapshot)snapshot=override.snapshot;
        const canonical=JSON.stringify(snapshot,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
        const sourceHash=createHash('sha256').update(canonical).digest('hex');
        const body=Buffer.from(JSON.stringify(override?.published||{...snapshot,lifecycleStatus:'published',sourceHash,sourceVersionId:'local-artifact-fixture'})).toString('base64');
        receipt.syntheticResearchReads=(receipt.syntheticResearchReads||0)+1;
        await run('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body});return;
      }
      if(!['GET','HEAD'].includes(request.method))throw Error('Fixture blocks method '+request.method+' '+new URL(request.url).pathname);
      if(++receipt.requests>receipt.limit)throw Error('Artifact fixture request bound exceeded');
      let file=artifactPath(request.url,root),status=200;
      try {
        if(!path.extname(file)) {
          try {if((await stat(file+'.html')).isFile())file+='.html';}catch{}
        }
        if((await stat(file)).isDirectory())file=path.join(file,'index.html');
      }catch {file=path.join(root,'404.html');status=404;}
      const body=request.method==='HEAD'?'':(await readFile(file)).toString('base64');
      await run('Fetch.fulfillRequest',{requestId,responseCode:status,responseHeaders:[{name:'Content-Type',value:types[path.extname(file)]||'application/octet-stream'},{name:'Cache-Control',value:'no-store'}],body});
    })().catch(async error=>{receipt.failures.push(error.message);await run('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'}).catch(()=>{});});
  });
  await run('Fetch.enable',{patterns:[{urlPattern:receipt.origin+'/*',requestStage:'Request'}]});
  return {receipt,async complete(){await run('Fetch.disable');events.delete('Fetch.requestPaused');}};
}
