import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verificationRelease} from './company-verification-release.mjs';

test('published evidence requires exact clean staging SHA and never accepts an artifact fixture',async()=>{
  const keys=['COMPANY_VERIFY_LIVE','COMPANY_VERIFY_ORIGIN','COMPANY_VERIFY_EXPECTED_SHA','COMPANY_VERIFY_ARTIFACT'];
  const saved=Object.fromEntries(keys.map(k=>[k,process.env[k]])),originalFetch=globalThis.fetch;
  const sha='07645f8df6c5b2af22b5e5f992b6d2f97710188d';
  try {
    process.env.COMPANY_VERIFY_LIVE='1';process.env.COMPANY_VERIFY_ORIGIN='https://company-dev.netmelonai.com';
    process.env.COMPANY_VERIFY_EXPECTED_SHA=sha;delete process.env.COMPANY_VERIFY_ARTIFACT;
    globalThis.fetch=async url=>{assert.equal(url,'https://company-dev.netmelonai.com/release-manifest.json');return {ok:true,json:async()=>({sourceCommit:sha,sourceDirty:false})}};
    assert.equal((await verificationRelease()).verificationScope,'published-staging');
    process.env.COMPANY_VERIFY_ARTIFACT='1';await assert.rejects(verificationRelease(),/cannot use artifact/);delete process.env.COMPANY_VERIFY_ARTIFACT;
    process.env.COMPANY_VERIFY_ORIGIN='https://netmelonai.com';await assert.rejects(verificationRelease(),/registered staging/);process.env.COMPANY_VERIFY_ORIGIN='https://company-dev.netmelonai.com';
    process.env.COMPANY_VERIFY_EXPECTED_SHA='unknown';await assert.rejects(verificationRelease(),/exact deployed SHA/);process.env.COMPANY_VERIFY_EXPECTED_SHA=sha;
    globalThis.fetch=async()=>({ok:false,status:503});await assert.rejects(verificationRelease(),/HTTP 503/);
    for(const response of [{sourceCommit:'a'.repeat(40),sourceDirty:false},{sourceCommit:sha,sourceDirty:true}]) {
      globalThis.fetch=async()=>({ok:true,json:async()=>response});await assert.rejects(verificationRelease(),/source changed or is dirty/);
    }
  } finally {
    globalThis.fetch=originalFetch;
    for(const key of keys)saved[key]===undefined?delete process.env[key]:process.env[key]=saved[key];
  }
});
