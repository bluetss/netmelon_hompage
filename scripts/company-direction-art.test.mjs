import test from 'node:test';
import assert from 'node:assert/strict';
import {directionArtwork} from './company-direction-art.mjs';

const home='<p class="overview-copy">Netmelon</p><section><div><div class="product-entry-buttons"><a href="/install">Install</a><a href="/products/naepopquiz">App</a></div></div></section>';
const slot='<div class="product-card-media"></div>';
const cards='<head></head><article id="naepopquiz-app"><h1 id="home-app-title">App</h1><p id="home-app-copy">Body</p>'+slot+'</article><section id="naepopquiz-studio">'+slot+'</section>';
for(const lang of ['ko','en']){
 test(lang+' home separates the corporate hero and four stills',()=>{
  const [hero,app]=directionArtwork(home,'home',lang).split('<section>');
  assert.doesNotMatch(hero,/<img|<video/);
  assert.equal(hero.match(/class="voice-track"/g).length,4);
  assert.deepEqual([...app.matchAll(/class="device-frame" data-screen="(\w+)"/g)].map(m=>m[1]),['feed','shadow','studio','agent']);
  assert.equal(app.match(/<img /g).length,4);
  assert.doesNotMatch(hero+app,/gallery.js|<video|<button|\.mp4/);
  assert.ok(app.includes('href="/install"'));
  assert.ok(app.includes(lang+'-product-refined'));
 });
 test(lang+' product has five individual demos without tabs or eager video sources',()=>{
  const result=directionArtwork(cards,'product',lang);
  assert.equal(result.match(/class="playback-art"/g).length,1);
  assert.equal(result.match(/<canvas /g).length,1);
  assert.doesNotMatch(result,/record-sleeve|places\.webp/);
  assert.ok(result.indexOf('class="playback-art"')<result.indexOf('data-screen="shadow"'));
  assert.equal(result.match(/class="product-demo"/g).length,5);
  assert.deepEqual([...result.matchAll(/class="device-frame" data-screen="(\w+)"><span class="device-rim"><video/g)].map(m=>m[1]),['shadow','feed','studio','agent','languages']);
  assert.equal(result.match(/<video muted playsinline preload="none"/g).length,5);
  assert.deepEqual([...result.matchAll(/data-src=".*?\/(\w+)\.mp4"/g)].map(m=>m[1]),['shadow','feed','studio','agent','languages']);
  assert.ok(result.includes(lang==='ko'?'한 번의 재생으로':'Press play once'));
  assert.ok(result.includes(lang==='ko'?'자동 재생':'autoplay'));
  assert.ok(result.includes(lang==='ko'?'훈련 계획':'Plan your practice'));
  assert.match(result,/id="languages-heading"/);
  assert.equal(result.match(/class="language-open" hidden/g).length,1);
  assert.equal(result.match(/class="flag-wave"/g).length,1);
  const wave=result.split('class="flag-wave"')[1].split('</div>')[0];
  const flags=[...wave.matchAll(/language-flags\/(\w+)\.svg/g)].map(m=>m[1]);
  assert.deepEqual(flags.sort(),[...new Set(Object.values(regions).flatMap(s=>s.split('+')))].sort());
  assert.equal(wave.match(/class="target"/g).length,training.length);
  assert.match(result,lang==='ko'?/말하기 훈련을 지원하는 언어는 계속 추가될 예정입니다/:/More languages will be added/);
  assert.match(result,/<dialog id="language-options"[^]*class="training-languages"/);
  assert.equal(result.match(/<tr data-voice=/g).length,76);
  assert.ok(result.indexOf('class="language-open"')>result.indexOf('data-screen="languages"'));
  assert.doesNotMatch(result,/role="tab"| controls=| src="[^"]+\.mp4"/);
 });
}
test('missing media slot fails the build and company page stays unchanged',()=>{
 for(const page of ['home','product'])assert.throws(()=>directionArtwork('',page,'en'));
 assert.equal(directionArtwork(home,'company','en'),home);
});

import {studies,studyPage} from './company-art-studies.mjs';
test('each study replaces the waveform while preserving the four screens and actions',()=>{
 for(const lang of ['ko','en']){
  const original=directionArtwork('<head></head><main data-company-layout>'+home+'</main>','home',lang);
  for(const id of studies){
   const page=studyPage(original,id);
   assert.ok(page.includes('data-study="'+id+'"'));
   assert.doesNotMatch(page,/voice-track|<video|setInterval/);
   assert.equal(page.match(/<img /g).length,4);
   assert.equal(page.match(/<a href=/g).length,id==='b'?1:2);
   assert.ok(page.includes('href="/install"'));
   assert.equal(page.includes('particles.js'),id==='b');
   assert.equal(page.includes(lang+'-product-refined'),id!=='b');
  }
 }
});

import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
test('B repaints the canvas using the active palette on theme and width changes',()=>{
 const colors=new Set();
 let themeChanged,sizeChanged,clears=0;
 const compact={matches:true,addEventListener(_,fn){sizeChanged=fn}};
 const ctx={clearRect(){clears++;colors.clear()},beginPath(){},arc(){},fill(){colors.add(this.fillStyle)}};
 const canvas={getContext:()=>ctx};
 let palette=['ink','mint'];
 runInNewContext(readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8'),{
  document:{querySelector:()=>canvas,documentElement:{}},
  getComputedStyle:()=>({getPropertyValue:key=>palette[key==='--particle-body'?0:1]}),
  matchMedia:()=>compact,
  MutationObserver:class{constructor(fn){themeChanged=fn}observe(_,options){assert.equal(options.attributeFilter[0],'data-theme')}}
 });
 assert.deepEqual(colors,new Set(palette));
 palette=['mint','ice'];
 themeChanged();
 assert.deepEqual(colors,new Set(palette));
 compact.matches=false;
 sizeChanged();
 assert.equal(clears,3);
});

test('first card follows scroll in either direction without a clock or hover',()=>{
 const events={},motion={matches:false,addEventListener(_,fn){events.motion=fn}};
 const ctx={clearRect(){},beginPath(){},arc(){},fill(){},fillRect(){}};
 const canvas={getContext:()=>ctx,closest:()=>({})};
 const window={scrollY:0,addEventListener(name,fn){events[name]=fn}};
 const scope={
  window,document:{querySelector:()=>canvas,documentElement:{}},
  getComputedStyle:()=>({getPropertyValue:key=>key==='--stack-hold'?'800px':'mint'}),
  matchMedia:q=>q.includes('motion')?motion:{matches:true,addEventListener(){}},
  MutationObserver:class{observe(){}}
 };
 const value=runInNewContext(readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8')+'\n;()=>amount',scope);
 for(const [y,expected] of [[0,1],[152,.75],[376,.5],[592,.25],[800,0],[592,.25],[376,.5],[0,1]]){
  window.scrollY=y;
  events.scroll();
  assert.ok(Math.abs(value()-expected)<1e-8);
 }
 motion.matches=true;
 window.scrollY=152;
 events.motion();
 assert.equal(value(),1);
 window.scrollY=376;
 events.pageshow();
 assert.equal(value(),.5);
 window.scrollY=740;
 events.resize();
 assert.equal(value(),0);
});

test('second card reveals again after scrolling back',()=>{
 let observe;
 const classes=new Set(),group={classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}},frames=new Map();
 const ctx={clearRect(){},beginPath(){},arc(){},fill(){}};
 const canvas={getContext:()=>ctx,closest:()=>({})};
 const scope={
  window:{IntersectionObserver:true,addEventListener(){},innerHeight:800,scrollY:0},document:{querySelector:s=>s==='.voice-product'?group:canvas,documentElement:{}},
  getComputedStyle:()=>({getPropertyValue:()=>'mint'}),
  matchMedia:q=>({matches:q.includes('max-width'),addEventListener(){}}),
  MutationObserver:class{observe(){}},performance:{now:()=>0},
  IntersectionObserver:class{constructor(fn){observe=fn}observe(){}},
  cancelAnimationFrame:k=>frames.delete(k),requestAnimationFrame:fn=>{frames.set(fn,fn);return fn}
 };
 runInNewContext(readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8'),scope);
 const send=(target,intersectionRatio)=>observe([{target,intersectionRatio}]);

 send(group,.8);
 assert.ok(classes.has("revealed"));
 assert.equal(frames.size,0);
 send(group,.17);
 assert.equal(frames.size,0);
 send(group,0);
 assert.ok(!classes.has("revealed"));
 send(group,.65);
 assert.ok(classes.has("revealed"));
});

test('one coastline and three island coordinates on the Korea-centred globe',()=>{
 const source=readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8');
 const {coast,points}=runInNewContext(source.slice(source.indexOf('const coastline='),source.indexOf('// Particle forms:'))+'({coast:coastline,points:islands})');
 assert.ok(coast.startsWith('M') && coast.endsWith('Z'));
 assert.equal(points.length,3);
 const [[x,y],[u,v],[m,n]]=points;
 assert.ok(m<600 && n>620);
 assert.ok(x>600 && y<540 && v>y && u-x>18);
 assert.doesNotMatch(source,/masks|p\.korea/);
});

test('wave points leave the globe but stay inside the artwork at both sizes',()=>{
 const source=readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8');
 const wave=runInNewContext('const tau=Math.PI*2;'+source.slice(source.indexOf('function angles('),source.indexOf('let palette;'))+'wave');
 for(const n of [11664,30976]){
  let outside=0;
  for(let i=0;i<n;i++){
   const [x,y,alpha]=wave(i,n);
   assert.ok(x>=0 && x<=1200 && y>=0 && y<=1080 && alpha>=0 && alpha<=1);
   if(alpha>0 && Math.hypot(x-600,y-540)>435)outside++;
  }
  assert.ok(outside>n*.03);
 }
});

test('all three surfaces stay inside the frame throughout interpolation',()=>{
 const source=readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8');
 const arc=runInNewContext(source.slice(source.indexOf('function arcCoordinate'),source.indexOf('function paint('))+'arcCoordinate');
 function checkArc(start,end,across,size){
  const t=.5+(end-start)/(2.08*across);
  if(t>0 && t<1){
   const value=arc(start,end,across,t);
   assert.ok(value>6 && value<size-6);
  }
 }
 const particle=runInNewContext('const tau=Math.PI*2;'+source.slice(source.indexOf('function angles('),source.indexOf('let palette;'))+'particle');
 for(const n of [11664,30976]){
  for(let i=0;i<n;i++){
   // Check both endpoints and the interior extremum of each quadratic.
   const points=particle(i,n);
   for(let j=0;j<2;j++){
    const [x,y]=points[j],[u,v]=points[j+1];
    checkArc(x,u,y-v,1200);
    checkArc(y,v,u-x,1080);
   }
   assert.equal(points.length,3);
   for(const [x,y,alpha,light] of points){
    assert.ok(x>12 && x<1188 && y>12 && y<1068);
    assert.ok(alpha>=0 && alpha<=1 && light>=0 && light<=1);
   }
  }
 }
});

test('islands replace ordinary particles with unchanged brightness and radius',()=>{
 const source=readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8');
 for(const matches of [true,false]){
  const ctx={clearRect(){},beginPath(){},arc(){},fill(){}};
  const scope={document:{querySelector:()=>({getContext:()=>ctx}),documentElement:{}},
   getComputedStyle:()=>({getPropertyValue:()=>'mint'}),
   matchMedia:()=>({matches,addEventListener(){}}),
   MutationObserver:class{observe(){}}};
  const {cloud,islands,wave}=runInNewContext(source+'\n;({cloud,islands,wave})',scope);
  for(const [x,y] of islands){
   const i=cloud.findIndex(p=>p[0][0]===x && p[0][1]===y);
   assert.ok(i>=0);
   const original=wave(i,cloud.length);
   assert.equal(cloud[i][0][2],original[2]);
   assert.equal(cloud[i][0][3],original[3]);
   assert.equal(cloud[i].radius,(matches?3.05:1.85)*(1+.19*(original[3]-.5)));
  }
 }
});

test('the upper and lower lip meet at both corners and separate in the middle',()=>{
 const source=readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8');
 const mouth=runInNewContext(source.slice(source.indexOf('function mouth('),source.indexOf('// Interpolate between'))+'mouth');
 for(const n of [11664,30976]){
  for(const i of [0,n/2-1]){
   const [x,y]=mouth(i,n),[u,v]=mouth(i+n/2,n);
   assert.ok(Math.hypot(x-u,y-v)<1);
  }
  assert.ok(mouth(3*n/4,n)[1]-mouth(n/4,n)[1]>100);
 }
});

test('the voice starts at the far lip corner and follows the app signal',()=>{
 const source=readFileSync(new URL('../docs/design/previews/particles.js',import.meta.url),'utf8');
 const {angles,lipCount,utterance,signalStart}=runInNewContext(source.slice(source.indexOf('function angles('),source.indexOf('// Interpolate between'))+'({angles,lipCount,utterance,signalStart})');
 for(const n of [11664,30976]){
  const split=lipCount(n);
  const [x,y]=utterance(split,n);
  for(const i of [split/2-1,split-1]){
   const [u,v]=utterance(i,n);
   assert.ok(Math.hypot(x-u,y-v)<1);
  }
  for(let i=0;i<n;i++)assert.equal(angles(i,n)[0]>=signalStart,i>=split);
 }
});

import {sheetMode} from '../docs/design/previews/install-sheet.mjs';
test('install sheet follows the phone or tablet OS regardless of viewport width',()=>{
  for (const userAgent of ['iPhone','iPad']) assert.equal(sheetMode({userAgent}),'ios');
  assert.equal(sheetMode({platform:'MacIntel',maxTouchPoints:5}),'ios');
  for (const userAgent of ['Android Mobile','Android']) assert.equal(sheetMode({userAgent}),'android');
  assert.equal(sheetMode({userAgentData:{platform:'Android'}}),'android');
});
test('desktop including touch laptops retains the QR dialog',()=>{
  assert.equal(sheetMode({platform:'MacIntel',maxTouchPoints:0}),undefined);
  assert.equal(sheetMode({platform:'Win32',maxTouchPoints:10}),undefined);
  assert.equal(sheetMode({userAgent:'Chrome'}),undefined);
});
test('compact comparison frames use a sheet without guessing a store',()=>{
  assert.equal(sheetMode({userAgent:'Windows'},true),'other');
  assert.equal(sheetMode({userAgent:'iPad'},true),'ios');
  assert.equal(sheetMode({userAgent:'Android'},true),'android');
});

import {languageList,regions,training,languageCount,options} from './company-languages.mjs';
import {technologies} from './company-technologies.mjs';
test('speech targets are independent of countries',()=>{
 assert.deepEqual(training,['ko','en','ja','th']);
 assert.equal(languageCount,75);
 assert.equal(options,76);
 const product=languageList('ko');
 const chips=product.match(/<ul class="training-languages">(.*?)<\/ul>/)[1];
 assert.equal(chips.replace(/<[^>]+>/g,''),'한국어영어일본어태국어');
 assert.match(chips,/us\.svg.*gb\.svg/);
 for(const code of new Set(Object.values(regions).flatMap(s=>s.split('+')))){
   const svg=readFileSync(new URL('../images/language-flags/'+code+'.svg',import.meta.url),'utf8');
   assert.match(svg,/<svg /);
   assert.doesNotMatch(svg,/<script|<foreignObject|onload=/i);
 }
 assert.equal((product.match(/data-voice="zh"/g)||[]).length,2);
});
test('careers share verified technology tags across languages',()=>{
 const tags=lang=>technologies(lang).flatMap(x=>x.items);
 assert.deepEqual(tags('ko'),tags('en'));
 assert.doesNotMatch(tags('ko').join(' '),/just_audio|audio_service|sherpa-onnx|SmolVLM|Kokoro|Supertonic/);
 for(const name of ['Flutter Web','ONNX Runtime','Rust','WebAssembly','Multimodal AI','Firestore']){
  assert.ok(tags('ko').includes(name));
 }
});

test('voice evidence is scoped to the translation list and excludes experimental advanced packs',()=>{
 const product=languageList('ko');
 const rows=[...product.matchAll(/<tr data-voice="([^"]+)".*?<\/tr>/g)];
 const entries=rows.map(([html])=>[...html.matchAll(/<td [^>]+>(.)<\/td>/g)].map(m=>m[1]).join(''));
 assert.equal(entries.length,76);
 assert.equal(entries.filter(flags=>flags[0]==='✓').length,4);
 assert.equal(entries.filter(flags=>flags[3]==='✓').length,31);
 assert.equal(entries.filter(flags=>flags[2]==='—').length,8);
 assert.equal(entries[rows.findIndex(([,code])=>code==='fil')],'—✓✓—');
 assert.equal(entries[3],'✓✓✓—');
});

test('opening wave follows display time and resumes without a hidden-time jump',()=>{
 const code=readFileSync(new URL('../docs/design/previews/product-study.js',import.meta.url),'utf8');
 const clock=code.slice(code.indexOf('let frame=null;'),code.indexOf('const copies ='));
 for(const hz of [60,120]){
  let time=0,id=0;
  const pending=new Map();
  const sync=runInNewContext(clock+'\nsyncWave',{
   ctx:{},get lastPaint(){return time;},drawVoice(t){time=t;},
   requestAnimationFrame(fn){pending.set(++id,fn);return id;},
   cancelAnimationFrame(handle){pending.delete(handle);}
  });
  function tick(now){
   assert.equal(pending.size,1);
   const [key,fn]=pending.entries().next().value;
   pending.delete(key);
   fn(now);
  }
  sync(true);
  sync(true);
  for(let i=0;i<=hz;i++)tick(i*1000/hz);
  assert.ok(Math.abs(time-1)<1e-8);
  sync(false);
  assert.equal(pending.size,0);
  sync(true);
  tick(10000);
  assert.ok(Math.abs(time-1)<1e-8);
  tick(10000+1000/hz);
  assert.ok(Math.abs(time-1-1/hz)<1e-8);
 }
});
