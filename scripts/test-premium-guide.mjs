import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadPremiumGuide,premiumMessages,premiumGuideBody} from './premium-guide.mjs';
import {productChapters} from './product-chapters.mjs';
test('guide uses the native App benefit bindings and exact localized summaries',async()=>{
 const guide=await loadPremiumGuide();
 const bundled=JSON.parse(await readFile('data/app-premium-guide.json','utf8'));
 for(const locale of ['ko','en']){
  const html=premiumGuideBody(locale,guide.locales[locale]);
  assert.equal(guide.locales[locale].length,5);
  for(const item of guide.locales[locale]){
   const pinned=bundled.locales[locale].find(value=>value.id===item.id);
   assert.equal(item.title,pinned.title);assert.equal(item.summary,pinned.summary);
   assert.ok(html.includes(item.title));
  }
  assert.ok(!html.includes('활성화됐어요'));
 }
});
test('native benefit additions and missing translations cannot silently disappear',()=>{
 const panel='enum PremiumBenefit { one, two, }\nString title(AppLocalizations strings) => switch (this) {\n PremiumBenefit.one => strings.titleOne,\n  };\nString summary(AppLocalizations strings) => switch (this) {\n PremiumBenefit.one => strings.summaryOne,\n  };';
 assert.throws(()=>premiumMessages(panel,{titleOne:'One',summaryOne:'Summary'}),/missing: two/);
});
test('guide escapes App strings and uses no purchased-entitlement success messages',async()=>{
 const items=(await loadPremiumGuide()).locales.ko.map(item=>item.id==='adFreePlayback'?{...item,title:'<script>',summary:'first\\nsecond & third'}:item);
 const html=premiumGuideBody('ko',items);
 assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('first<br>second &amp; third'));
});
test('Premium card keeps subscribe and guide together and removes the requested credit sentence',()=>{
 for(const locale of ['ko','en']){
  const html=productChapters(locale,'','https://app-dev.naepopquiz.com');
  assert.ok(html.includes('href="/'+(locale==='en'?'en/':'')+'premium?lang='+locale+'"'));
  const card=html.split('id="product-premium"')[1];
  assert.ok(card.indexOf('data-company-action="secondary"')<card.indexOf('data-company-action="primary"'));
  assert.equal(html.match(/class="chapter-actions company-action-pair"/g).length,2);
  assert.ok(!html.includes('스튜디오와 훈련 에이전트는 제공량을 공유'));
  assert.ok(!html.includes('Studio and the training agent share your allowance'));
 }
});
test('guide uses the shared paired actions and product benefit layout instead of a legal document',async()=>{
 const guide=await loadPremiumGuide();
 const html=premiumGuideBody('ko',guide.locales.ko);
 assert.ok(html.includes('data-premium-story'));
 assert.equal(html.match(/class="premium-story-card /g).length,10);
 assert.ok(html.includes('class="company-action-pair"'));
 assert.ok(!html.includes('class="legal-page"'));
 assert.equal(html.match(/data-app-benefit="/g).length,5);
 assert.equal(html.match(/data-premium-film="/g).length,5);
 assert.equal(html.match(/<details>/g).length,5);
 assert.ok(html.includes('id="premium-comparison"'));
 assert.ok(html.includes('id="premium-agent"'));
 assert.ok(!html.includes('<video autoplay'));
});
