import test from 'node:test';
import assert from 'node:assert/strict';
import {directionArtwork} from './company-direction-art.mjs';

const product='<img data-site-src="training"><img data-site-src="studio">';
const home='<p class="overview-copy">Netmelon</p><section><div><div class="product-entry-buttons"><a href="/install">Install</a></div></div></section>';

test('corporate card has two responsive voice pairs, only product card shows the app',()=>{
 const [hero,app]=directionArtwork(home,'home',product,'ko').split('<section>');
 assert.doesNotMatch(hero,/<img/);
 assert.equal(hero.match(/class="voice-track"/g).length,4);
 assert.match(app,/screen-0.png/);
 assert.doesNotMatch(app,/screen-1.png/);
 assert.ok(app.includes('href="/install"'));
});
test('reject a missing product slot and preserve the company page',()=>{
 assert.throws(()=>directionArtwork('','home',product,'en'),/app actions/);
 assert.equal(directionArtwork(home,'company',product,'en'),home);
});
