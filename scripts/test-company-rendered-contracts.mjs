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

test('published launch article keeps its language pair, date, contact and product links',async()=>{
  for(const prefix of ['','en/']) {
    const route='announcements/naepopquiz-launch';
    const html=await readFile('dist/'+prefix+route+'.html','utf8');
    const nodes=all(elements(html));
    const article=nodes.find(n=>n.tag==='article' && 'data-press-release' in n.attrs);
    const hrefs=all(article).filter(n=>n.tag==='a').map(n=>n.attrs.href);
    assert.deepEqual(hrefs,['/'+prefix+'announcement','/'+prefix+'products/naepopquiz','mailto:netmelon@netmelonai.com']);
    assert.equal(nodes.find(n=>n.attrs?.class==='lang-link').attrs.href,(prefix?'/':'/en/')+route);
    const meta=nodes.find(n=>n.tag==='script'&&n.attrs.type==='application/ld+json');
    // elements() consumes raw scripts as one token, including the closing tag.
    const raw=html.slice(meta.openEnd,meta.end).match(/^([\s\S]*?)<\/script\s*>$/i);
    assert.ok(raw,'Missing JSON-LD closing tag for '+prefix+route);
    const schema=JSON.parse(raw[1])['@graph'].find(n=>n['@type']==='Article');
    assert.ok(schema,'Missing Article for '+prefix+route);
    assert.equal(schema.inLanguage,prefix?'en-US':'ko-KR');
    const summary=all(article).find(n=>n.tag==='p');
    assert.equal(schema.description,html.slice(summary.openEnd,summary.endStart));
    const heading=all(article).find(n=>n.tag==='h1');
    assert.equal(schema.headline,html.slice(heading.openEnd,heading.endStart));
    assert.equal(schema.datePublished,all(article).find(n=>n.tag==='time').attrs.datetime);
    const list=await readFile('dist/'+prefix+'announcement.html','utf8');
    assert.equal(all(elements(list)).find(n=>n.attrs?.id==='announcements').children.find(n=>n.children.some(k=>k.attrs.href==='/'+prefix+route))?.tag,'li');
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

test('Agent handoff is published and connected to both product locales',async()=>{
  for(const prefix of ['', 'en/']){
    const html=await readFile('dist/'+prefix+'products/naepopquiz.html','utf8');
    const script=all(elements(html)).find(n=>n.tag==='script'&&n.attrs.type==='module'&&'data-agent-handoff-runtime' in n.attrs);
    assert.ok(script,'Published module must survive asset fingerprinting');
    const runtime=await readFile('dist'+script.attrs.src,'utf8');
    assert.ok(runtime.includes('requestVideoFrameCallback'));
    const scene=all(elements(html)).find(n=>n.attrs&&'data-agent-handoff' in n.attrs);
    assert.ok(scene);
    assert.ok(all(scene).some(n=>n.tag==='video'&&n.attrs['data-clip']==='/media/ko/agent-character.mp4'));
    assert.ok(all(scene).some(n=>n.tag==='img'&&n.attrs.class==='agent-intro-mascot'));
  }
});

test('release rejects missing, duplicated, swapped and disconnected media on both journeys',async()=>{
  for (const prefix of ['', 'en/']) {
    const home=await readFile('dist/'+prefix+'index.html','utf8');
    const product=await readFile('dist/'+prefix+'products/naepopquiz.html','utf8');
    checkMediaBindings(home,product,prefix);
    const reject=(changed,pattern)=>assert.throws(()=>checkMediaBindings(home,changed,prefix),pattern);
    reject(product.replace(/<video [^>]*challenge-room\.mp4[^>]*><\/video>/,''),/video count/);
    reject(product.replace('offline-play.mp4','lock-screen.mp4'),/offline-play source/);
    reject(product.replace('data-recording','data-unbound'),/agent-character playback selector/);
    reject(product.replace('studio-personal.mp4','offline-play.mp4'),/studio-personal source/);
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

test('the plan comparison ends the product tour and limits credit purchases to Premium',async()=>{
  for(const prefix of ['', 'en/']){
    const html=await readFile('dist/'+prefix+'products/naepopquiz.html','utf8');
    const chapters=all(elements(html)).filter(n=>n.attrs?.class==='product-chapter');
    const index=chapters.findIndex(n=>n.attrs.id==='product-premium');
    assert.equal(index,chapters.length-1);
    assert.deepEqual(chapters.slice(-4).map(n=>n.attrs.id),
      ['product-room','product-offline','product-controls','product-premium']);
    for(const [id,label] of [['offline',prefix?'Offline':'오프라인'],['controls',prefix?'Lock screen':'잠금화면']]){
      const card=html.split('id="product-'+id+'"')[1].split('</section>')[0];
      assert(card.includes('<div class="chapter-copy"><p>'+label+'</p>'));
    }
    const actions=all(chapters[index]).filter(n=>n.tag==='a');
    assert.equal(actions.length,1);
    assert.ok(actions[0].attrs.href.endsWith('/billing'));
    assert.equal(all(chapters[index]).filter(n=>n.attrs?.class==='plan-check').length,11);
    assert.equal(all(chapters[index]).filter(n=>n.tag==='svg'&&n.attrs['aria-hidden']==='true').length,11);
    const rows=all(chapters[index]).filter(n=>n.tag==='tr');
    assert.equal(rows.length,10);
    assert(html.includes('<th scope="row">'+(prefix?'Agent':'에이전트')+'</th>'));
    assert(html.includes('<th scope="row">'+(prefix?'Advanced voices':'고급 음성')+'</th><td aria-describedby="voice-trial-note">*</td>'));
    assert(html.includes('id="voice-trial-note">* '+(prefix?'Only first-time sign-ups can try advanced voices free for 7 days.':'처음 가입한 분에 한해 고급 음성을 7일간 무료로 체험할 수 있어요.')));
    assert.equal(all(chapters[index]).filter(n=>n.attrs?.href?.endsWith('/billing')).length,1);
    assert.deepEqual(chapters.slice(0,3).map(n=>n.attrs.id),['product-agent','product-channel','product-devices']);
    assert.deepEqual(rows.slice(1).map(row=>all(row).filter(n=>n.attrs?.role==='img').length),
      [2,2,1,2,2,2,2,2,2]);
    const marks=all(rows.at(-1)).filter(n=>n.tag==='span');
    assert.deepEqual(marks.map(n=>n.attrs['aria-label']),prefix?['Unavailable','Available']:['이용 불가','이용 가능']);
    assert(!html.includes(prefix?'Studio and the training agent share your allowance':'스튜디오와 훈련 에이전트는 제공량을 공유'));
    assert.equal(all(chapters[index]).filter(n=>n.attrs?.href==='/'+prefix+'premium?lang='+(prefix?'en':'ko')).length,0);
  }
});

test('removed Premium guide pages and runtime are not published',async()=>{
  for(const file of ['premium.html','en/premium.html','premium-guide-source.json','scripts/premium-story.js','styles/premium-story.css']){
    await assert.rejects(readFile('dist/'+file,'utf8'),{code:'ENOENT'});
  }
});
