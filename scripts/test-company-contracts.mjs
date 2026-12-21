import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadCompanyContracts,validateSchema,componentRole} from './company-contracts.mjs';
import {composeCompanyPage,elements,annotateDocumentContent} from './company-layout.mjs';
import {artifactPath} from './company-artifact-fixture.mjs';
const all=node=>[node,...node.children.flatMap(all)];
test('contract vocabulary rejects unknown keys, missing fields, unsupported rules and duplicate values',()=>{
  assert.throws(()=>validateSchema({extra:1},{type:'object',properties:{},additionalProperties:false}),/unknown/);
  assert.throws(()=>validateSchema({},{type:'object',required:['route']}),/missing route/);
  assert.throws(()=>validateSchema('x',{minimum:3}),/Unsupported/);
  assert.throws(()=>validateSchema(3,{type:'integer'}),/unsupported schema type/);
  assert.throws(()=>validateSchema(['x','x'],{type:'array',uniqueItems:true,items:{type:'string'}}),/duplicate/);
});
test('every declared source exists and English pages have Korean counterparts',async()=>{
  const {pages}=await loadCompanyContracts();
  assert.equal(pages.size,53);
  for(const route of ['premium.html','en/premium.html'])assert.equal(pages.get(route).contentSource,'scripts/premium-guide.mjs');
  assert.equal(pages.get('careers.html').loading,'bounded-data-request');
  assert.equal(pages.get('en/careers.html').loading,'build-time');
});
test('page schema rejects missing source, invented layout and locale values',async()=>{
  const schema=JSON.parse(await readFile('contracts/company-pages.schema.json','utf8'));
  const original=JSON.parse(await readFile('contracts/company-pages.json','utf8'));
  for(const mutate of [p=>delete p.contentSource,p=>p.outerLayout='invented',p=>p.locale='unknown',p=>p.route='../private.html']) {
    const sample=structuredClone(original);mutate(sample.pages[0]);
    assert.throws(()=>validateSchema(sample,schema));
  }
});
test('semantic roles distinguish peer headings and nested item headings without rewriting content',()=>{
  const html='<html><head></head><body><header class="site-header"></header><main><section><h2>Section</h2><article class="info-card"><h2>Item</h2><p>Body</p></article><table><tr><td>Value</td></tr></table></section></main></body></html>';
  const input=all(elements(html));
  assert.deepEqual(input.filter(n=>n.tag==='h2').map(componentRole),['section-title','item-title']);
  const nested=all(elements('<article class="ir-card"><h1>Page heading</h1><h2>Item heading</h2></article>'));
  assert.deepEqual(nested.filter(n=>['h1','h2'].includes(n.tag)).map(componentRole),['section-title','item-title']);
  const result=composeCompanyPage(html,'sample.html',null,{pageType:'document',loading:'build-time',outerLayout:'document-card'});
  assert.equal(result.cards,1);
  assert.match(result.html,/data-company-type="document"/);
  assert.match(result.html,/data-company-component="item-title">Item/);
  const text=s=>s.replace(/<[^>]*>/g,'').trim();assert.equal(text(result.html),text(html));
});
test('career template and generated page share exactly one runtime; no hidden second implementation',async()=>{
  for(const file of ['careers.html','careers.template.html']) {
    const html=await readFile(file,'utf8');
    assert.equal(all(elements(html)).filter(n=>n.tag==='script'&&n.attrs.src==='/scripts/careers-ko.js').length,1);
    assert.ok(!html.includes('const CAREERS_COLLECTION'));
  }
  const runtime=await readFile('scripts/careers-ko.js','utf8');
  assert.match(runtime,/completeDataLoad\(false\)/);
  assert.match(runtime,/careers-skeleton/);
});
test('composition contracts do not change query, identity, source body or form binding',()=>{
  const html='<html><head></head><body><header class="site-header"></header><main><section><form id="same"><input name="email"><a href="/careers?job_id=exact#detail">Exact</a></form><script>const raw="<h2>Do not annotate</h2>"</script></section></main></body></html>';
  const result=composeCompanyPage(html,'careers.html',null,{pageType:'careers',loading:'bounded-data-request',outerLayout:'section-stack'});
  assert.ok(result.html.includes('<form id="same"><input name="email">'));
  assert.ok(result.html.includes('href="/careers?job_id=exact#detail"'));
  assert.ok(result.html.includes('const raw="<h2>Do not annotate</h2>"'));
});
test('browser artifact fixture is confined to public company GET paths and local dist',()=>{
  assert.ok(artifactPath('https://company-dev.netmelonai.com/research').endsWith('/dist/research'));
  for(const url of ['https://netmelonai.com/research','https://company-dev.netmelonai.com/__/auth/handler','https://company-dev.netmelonai.com/%2e%2e%2fsecret','https://company-dev.netmelonai.com/%5csecret'])assert.throws(()=>artifactPath(url));
});
test('JSON document roles survive runtime replacement without changing publisher text or links',()=>{
  const body='<h1>Title</h1><section><h2 id="article-1">Clause</h2><p>Original <a href="privacy-contact.html">contact</a></p></section><h3>Details</h3>';
  const compiled=annotateDocumentContent(body);
  assert.equal(compiled.replace(/ data-company-component="[^"]+"/g,''),body);
  assert.equal(annotateDocumentContent(compiled),compiled);
  assert.match(compiled,/<h1 data-company-component="section-title">/);
  assert.match(compiled,/<h2 id="article-1" data-company-component="item-title">/);
  assert.match(compiled,/<h3 data-company-component="item-title">/);
});

test('inert layout seed preserves publisher text without creating executable markup',async()=>{
  const {serializeLayoutSeed}=await import('./company-layout.mjs');
  const value={title:'</script><script>alert(1)</script>',mission:'a < b & c',locale:'한국어'};
  const encoded=serializeLayoutSeed(value);
  assert.ok(!encoded.includes('<'));
  assert.deepEqual(JSON.parse(encoded),value);
});
