// Explicit offline validation using a locally built, pinned Google reference
// parser. No package installation, network, or cloud configuration changes.
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {companyStagingRobots} from './company-staging-robots.mjs';
const engine=process.env.COMPANY_ROBOTS_REFERENCE_ENGINE;
if(!engine?.startsWith('/tmp/'))throw Error('A task-local Google reference parser is required');
const root=await mkdtemp(path.join(tmpdir(),'npq-company-robots-cases-'));
const prefix=await readFile('fixtures/company/cdn-robots-prefix.txt','utf8');
const cases={origin:companyStagingRobots,cdnCombined:prefix+companyStagingRobots};
if(process.env.COMPANY_ROBOTS_RESPONSE_FILE)cases.published=await readFile(process.env.COMPANY_ROBOTS_RESPONSE_FILE,'utf8');
const agents=['Googlebot','Bingbot','NPQTestCrawler','GoogleOther','GPTBot','ClaudeBot'];
const paths=['/','/research','/en/research','/products/naepopquiz','/careers?job_id=test','/?q=x','/assets/site.css','/a%2Fb','/%ED%95%9C%EA%B8%80','/a/b/c','/robots.txt','/404','/A','/0','/%2F','/x?y=z%20x'];
const outcomes=[];
async function checkBody(name,body,expected) {
  const file=path.join(root,name+'.txt');await writeFile(file,body);
  for(const agent of agents)for(const urlPath of paths) {
    const result=execFileSync(engine,[file,agent,'https://company-dev.netmelonai.com'+urlPath],{encoding:'utf8'}).trim();
    if(!['allow','deny'].includes(result))throw Error('Invalid reference parser response');
    outcomes.push({case:name,agent,path:urlPath,result});
    if(expected&&result!==expected)throw Error('Unexpected crawl decision: '+JSON.stringify(outcomes.at(-1)));
  }
}
await checkBody('previous-conflict',prefix+'User-agent: *\nDisallow: /\n');
if(!outcomes.some(r=>r.case==='previous-conflict'&&r.agent==='Googlebot'&&r.result==='allow'))throw Error('Reference did not reproduce the observed conflict');
for(const [name,body] of Object.entries(cases))await checkBody(name,body,'deny');
await writeFile('/tmp/company-robots-reference-results.json',JSON.stringify({engine,cases:Object.keys(cases),checks:outcomes.length,allCorrectedDenied:true,outcomes},null,2)+'\n');
console.log(JSON.stringify({checks:outcomes.length,allCorrectedDenied:true,cases:Object.keys(cases)}));
