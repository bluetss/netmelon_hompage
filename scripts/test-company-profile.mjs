import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publishedProfile} from './company-profile.mjs';

const snapshot=JSON.parse(readFileSync(new URL('../data/company-source.ko.json',import.meta.url)));
const fields=Object.entries(snapshot.identity).map(([name,targetText])=>({fieldPath:'identity.'+name,targetText,status:'reviewed'}));
for(const item of snapshot.coreValues)for(const key of ['title','body']){
  fields.push({fieldPath:'coreValues.'+item.key+'.'+key,targetText:item[key],status:'published'});
}
const route={routeId:'company.overview',sourceVersionId:'example',publishedAt:snapshot.publishedAt,fields};
const translate=entry=>publishedProfile({targetLocale:'en',routes:[{routeId:'company.home'},entry]},'en',0);

test('company and history use distinct existing Hosting routes',()=>{
  const {hosting}=JSON.parse(readFileSync(new URL('../firebase.json',import.meta.url)));
  const routes=hosting.find(h=>h.target==='company').rewrites;
  const run=source=>routes.find(r=>r.source===source).run;
  assert.deepEqual(run('/company/public-overview'),run('/web-cms/public/company-history'));
});
test('older, unchanged and default publications preserve the SEO document',()=>{
  for(const delta of [0,1000])assert.equal(publishedProfile(snapshot,'ko',Date.parse(snapshot.publishedAt)+delta),null);
  assert.equal(publishedProfile({...snapshot,isDefault:true},'ko',0),null);
  assert.equal(translate({routeId:'company.careers'}),null);
});
test('Korean order and reviewed English overview use the same complete fields',()=>{
  const ko=publishedProfile({...snapshot,coreValues:[...snapshot.coreValues].reverse()},'ko',0);
  const en=translate(route);
  assert.equal(ko.copy.length,4);
  assert.deepEqual(en.copy,ko.copy);
  assert.deepEqual(en.values.map(v=>v.title),ko.values.map(v=>v.title));
  assert.equal(en.values.length,5);
});
test('reject partial, duplicate or draft content before changing the document',()=>{
  assert.throws(()=>translate({...route,fields:fields.slice(0,-1)}));
  assert.throws(()=>translate({...route,fields:fields.map(f=>({...f,status:'draft'}))}));
  assert.throws(()=>publishedProfile({...snapshot,coreValues:[...snapshot.coreValues,snapshot.coreValues[0]]},'ko',0));
  assert.throws(()=>publishedProfile({...snapshot,identity:{}},'ko',0));
});
test('legacy English overview cannot replace the bundled introduction or mask a new incomplete release',()=>{
  const legacy={...route,sourceVersionId:'mvc_v0_2',publishedAt:'2026-07-10T08:49:53.081000+00:00',
    fields:fields.filter(field=>field.fieldPath!=='identity.companyIntroBody')};
  assert.equal(translate(legacy),null);
  assert.throws(()=>translate({...legacy,sourceVersionId:'next'}));
  assert.throws(()=>translate({...legacy,publishedAt:'2026-07-11T00:00:00Z'}));
  assert.equal(translate({...legacy,fields}).copy[1],snapshot.identity.companyIntroBody);
});
