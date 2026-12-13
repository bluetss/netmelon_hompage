import {readFile} from 'node:fs/promises';

export async function verificationRelease() {
  if(process.env.COMPANY_VERIFY_LIVE!=='1')return JSON.parse(await readFile('dist/release-manifest.json','utf8'));
  if(process.env.COMPANY_VERIFY_ARTIFACT==='1')throw Error('Live verification cannot use artifact interception');
  const origin=process.env.COMPANY_VERIFY_ORIGIN;
  if(origin!=='https://company-dev.netmelonai.com')throw Error('Live company verification requires the registered staging origin');
  const expected=process.env.COMPANY_VERIFY_EXPECTED_SHA;
  if(!/^[a-f0-9]{40}$/.test(expected||''))throw Error('An exact deployed SHA is required');
  const response=await fetch(origin+'/release-manifest.json',{cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Published release manifest HTTP '+response.status);
  const release=await response.json();
  if(release.sourceCommit!==expected||release.sourceDirty!==false)throw Error('Published source changed or is dirty');
  return {...release,verificationScope:'published-staging'};
}
