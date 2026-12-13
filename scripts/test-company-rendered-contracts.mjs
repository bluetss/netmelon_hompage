import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadCompanyContracts} from './company-contracts.mjs';
import {elements} from './company-layout.mjs';
const all=node=>[node,...node.children.flatMap(all)];
test('rendered pages carry the same declared type/loading and permitted component roles',async()=>{
  // This contract is evaluated after build by check:firebase:staging as well.
  const {pages,components}=await loadCompanyContracts();
  for(const [route,page] of pages) {
    const file=await readFile('dist/'+route,'utf8');
    const nodes=all(elements(file));
    const main=nodes.find(n=>n.tag==='main');
    assert.equal(main.attrs['data-company-type'],page.pageType,route);
    assert.equal(main.attrs['data-company-loading'],page.loading,route);
    for(const n of nodes.filter(n=>n.attrs&&'data-company-component' in n.attrs))assert.ok(components.includes(n.attrs['data-company-component']),route);
  }
});
test('announcement resources retain a real documentation destination after regeneration',async()=>{
  for(const prefix of ['','en/']) {
    const html=await readFile('dist/'+prefix+'announcements/naepopquiz-product-documentation.html','utf8');
    const nav=all(elements(html)).find(n=>n.tag==='nav'&&'data-announcement-resources' in n.attrs);
    assert.ok(nav,prefix);
    assert.ok(all(nav).some(n=>n.tag==='a'&&n.attrs.href==='/'+prefix+'documents'),prefix);
    assert.ok((await readFile('dist/'+prefix+'documents.html','utf8')).includes('data-company-layout'));
  }
});
test('compiled legal JSON preserves exact source content except semantic view attributes',async()=>{
  for(const file of ['privacy.json','terms_of_service.json','data-deletion.json']) {
    const source=JSON.parse(await readFile(file,'utf8'));
    const compiled=JSON.parse(await readFile('dist/'+file,'utf8'));
    for(const [locale,entry] of Object.entries(compiled))if(typeof entry.content==='string') {
      assert.equal(entry.content.replace(/ data-company-component="[^"]+"/g,''),source[locale].content,file+' '+locale);
      for(const node of all(elements(entry.content)).filter(n=>['h1','h2','h3'].includes(n.tag)))assert.ok(node.attrs['data-company-component'],file+' '+locale);
    }
  }
  for(const prefix of ['','en/']) {
    const nodes=all(elements(await readFile('dist/'+prefix+'data-deletion.html','utf8')));
    const body=nodes.find(n=>n.attrs?.id==='policy-content');
    assert.ok(all(body).some(n=>n.tag==='ol'),prefix+' initial body must contain the actual deletion instructions');
  }
});
