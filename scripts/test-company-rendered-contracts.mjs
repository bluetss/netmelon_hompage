import {checkMediaBindings,checkRoomCovers} from './company-media-contract.mjs';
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

test('release rejects missing, duplicated, swapped and disconnected media on both journeys',async()=>{
  for (const prefix of ['', 'en/']) {
    const home=await readFile('dist/'+prefix+'index.html','utf8');
    const product=await readFile('dist/'+prefix+'products/naepopquiz.html','utf8');
    checkMediaBindings(home,product,prefix);
    const reject=(changed,pattern)=>assert.throws(()=>checkMediaBindings(home,changed,prefix),pattern);
    reject(product.replace(/<video [^>]*challenge-room\.mp4[^>]*><\/video>/,''),/video count/);
    reject(product.replace('watch-wear.mp4','watch-apple.mp4'),/watch-wear source/);
    reject(product.replace(/(car-bluetooth|tablet-classroom)\.mp4/g,
      name=>name.startsWith('car')?'tablet-classroom.mp4':'car-bluetooth.mp4'),/car-bluetooth source/);
    reject(product.replace('class="room-film"','class="inactive"'),/player selector/);
    reject(product.replace('fold-cover.webp','fold.webp'),/fold-cover poster/);
    reject(product.replace('data-clip="/media/ko/duo.mp4"','src="/media/ko/duo.mp4"'),/playback attributes/);
    assert.throws(()=>checkMediaBindings(home.replace('feed.mp4','studio.mp4'),product,prefix),/feed source/);
    const covers=all(elements(product)).filter(n=>n.tag==='img' && n.parent.attrs?.class==='room-covers');
    const urls=covers.map(n=>n.attrs['data-site-src']);
    assert.equal(new Set(urls).size,4);
    assert.throws(()=>checkRoomCovers(product.replaceAll(urls[0],urls[1]),urls,prefix),/challenge room covers/);
  }
});
