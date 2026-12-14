// Browser-test response fixture, never a server/Hosting deployment. GET only,
// exact public company staging origin, local dist only, bounded request count.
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
export async function installArtifactFixture(run,events) {
  const root=path.resolve('dist');
  await run('Network.enable');
  await run('Network.setBlockedURLs',{urls:['https://company-dev.netmelonai.com/cdn-cgi/rum*','*www.gstatic.com/firebasejs/*','*firestore.googleapis.com/*','*.firebaseio.com/*']});
  const receipt={kind:'local-build-network-fixture',origin:'https://company-dev.netmelonai.com',requests:0,limit:2500,blockedTelemetry:0,failures:[]};
  const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf'};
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
