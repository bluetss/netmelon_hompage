import test from 'node:test';
import assert from 'node:assert/strict';
import {directionArtwork} from './company-direction-art.mjs';
import {gallery,screens} from './company-screen-gallery.mjs';

const home='<p class="overview-copy">Netmelon</p><section><div><div class="product-entry-buttons"><a href="/install">Install</a></div></div></section>';

test('corporate card has two responsive voice pairs, only product card shows the app',()=>{
 const [hero,app]=directionArtwork(home,'home','ko').split('<section>');
 assert.doesNotMatch(hero,/<img|<video/);
 assert.equal(hero.match(/class="voice-track"/g).length,4);
 assert.match(app,/data-frame="feed">/);
 assert.ok(app.includes('href="/install"'));
});
test('reject a missing product slot and preserve the company page',()=>{
 assert.throws(()=>directionArtwork('','home','en'),/app actions/);
 assert.equal(directionArtwork(home,'company','en'),home);
});
test('four distinct views and no automatic video transfer or playback',()=>{
 for(const lang of ['ko','en'])for(const active of Object.keys(screens)){
  const html=gallery(lang,active);
  assert.equal(html.match(/aria-pressed="true"/g).length,1);
  assert.equal(html.match(/data-frame=/g).length,4);
  assert.equal(html.match(/ hidden>/g).length,3);
  assert.ok(html.includes('data-frame="'+active+'">'));
  assert.doesNotMatch(html,/autoplay/);
  assert.doesNotMatch(html,/<video/);
  assert.equal(html.match(/data-clip=/g).length,4);
  assert.equal(html.match(/img src=/g).length,1);
 }
});
test('app and Studio have independent initial screens',()=>{
 const cards='<div class="product-card-media"></div>'.repeat(2);
 const html=directionArtwork(cards,'product','ko');
 assert.match(html,/data-frame="shadow">.*data-frame="studio">/);
});
