import test from 'node:test';
import assert from 'node:assert/strict';
import {directionArtwork} from './company-direction-art.mjs';

const home='<p class="overview-copy">Netmelon</p><section><div><div class="product-entry-buttons"><a href="/install">Install</a><a href="/products/naepopquiz">App</a></div></div></section>';
const cards='<head></head>'+'<div class="product-card-media"></div>'.repeat(2);
for(const lang of ['ko','en']){
 test(lang+' home separates the corporate hero and four stills',()=>{
  const [hero,app]=directionArtwork(home,'home',lang).split('<section>');
  assert.doesNotMatch(hero,/<img|<video/);
  assert.equal(hero.match(/class="voice-track"/g).length,4);
  assert.equal(app.match(/<img /g).length,4);
  assert.doesNotMatch(hero+app,/gallery.js|<video|<button|\.mp4/);
  assert.ok(app.includes('href="/install"'));
  assert.ok(app.includes(lang+'-product-refined'));
 });
 test(lang+' product has silent pairs without tabs or eager video sources',()=>{
  const result=directionArtwork(cards,'product',lang);
  assert.equal(result.match(/class="demo-pair"/g).length,2);
  assert.equal(result.match(/<video muted playsinline preload="none"/g).length,4);
  assert.match(result,/feed.mp4.*shadow.mp4.*studio.mp4.*agent.mp4/);
  assert.doesNotMatch(result,/<button| controls| src="[^"]+\.mp4"/);
 });
}
test('missing media slot fails the build and company page stays unchanged',()=>{
 for(const page of ['home','product'])assert.throws(()=>directionArtwork('',page,'en'));
 assert.equal(directionArtwork(home,'company','en'),home);
});
