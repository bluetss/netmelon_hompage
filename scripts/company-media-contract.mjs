import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {elements} from './company-layout.mjs';

// Independent of the generator: removing a clip there must break the release check.
// Playback selects the home tour and device faces by their position in the DOM.
const tour = ['shadow','feed','studio','agent','languages'];
const chapters = [
  ['agent-character','agent'], ['studio-personal','channel'],
  ['duo','devices','duo','cover'], ['duo-open','devices','duo','inside'],
  ['fold-cover','devices','fold','cover'], ['fold','devices','fold','inside'],
  ['watch-apple','watch','apple'], ['watch-wear','watch','galaxy'],
  ['car-bluetooth','car'], ['tablet-classroom','tablet'], ['challenge-room','room'],
  ['offline-play','offline'], ['lock-screen','controls'],
];

function* walk(node) {
  yield node;
  for (const child of node.children) yield* walk(child);
}
function ancestor(node, attr, value) {
  for (let p=node.parent; p?.attrs; p=p.parent) {
    if (p.attrs[attr]===value) return true;
  }
  return false;
}

export function checkMediaBindings(home, product, locale) {
  for (const [isHome,html,expected] of [[true,home,tour.map(key=>[key])],[false,product,chapters]]) {
    const videos = [...walk(elements(html))].filter(n=>n.tag==='video');
    const page = locale + (isHome ? 'index' : 'products/naepopquiz');
    assert.equal(videos.length,expected.length,page+' video count');
    expected.forEach(([key,chapter,device,face],i)=>{
      const node = videos[i], a = node.attrs;
      const label = page+' '+key;
      const id = isHome ? 'naepopquiz-'+(key==='shadow'?'app':key) : 'product-'+chapter;
      assert(ancestor(node,'id',id),label+' wrong card');
      assert('muted' in a && 'playsinline' in a && a.preload==='none' && !('src' in a),label+' playback attributes');
      assert.equal(a.poster,'/media/ko/'+key+'.webp',label+' poster');
      assert.equal(a[isHome?'data-src':'data-clip'],'/media/ko/'+key+'.mp4',label+' source');
      assert(!((isHome?'data-clip':'data-src') in a),label+' unexpected source');
      if (isHome) assert(ancestor(node,'data-screen',key),label+' wrong screen');
      else if (face) {
        assert(ancestor(node,'data-model',device) && ancestor(node,'class','fold-frame '+face),label+' wrong device face');
      } else {
        if (device) assert(ancestor(node,'data-watch',device),label+' wrong watch');
        assert.equal(a.class,chapter+'-film',label+' player selector');
        if (['offline','controls','channel','agent'].includes(chapter)) assert('data-recording' in a,label+' playback selector');
        assert('loop' in a,label+' loop');
      }
    });
  }
}

export async function checkMediaFiles(root,dist,files) {
  const required = [...new Set([...tour,...chapters.map(([key])=>key)])];
  const media = required.flatMap(key=>[key+'.mp4',key+'.webp']);
  assert.deepEqual(files.filter(name=>name.startsWith('media/ko/') && name.endsWith('.mp4')).sort(),
    required.map(key=>'media/ko/'+key+'.mp4').sort(),'Unexpected or missing published video');
  const covers = [];
  for (const file of [...media,...[1,2,3,4].map(n=>'room-cover-'+n+'.webp')]) {
    const relative = 'media/ko/'+file;
    const source = await readFile(path.join(root,'docs/design/previews',relative));
    const published = await readFile(path.join(dist,relative));
    assert(source.length && source.equals(published),relative+' differs from the approved asset');
    if (file.startsWith('room-cover-')) {
      const url = '/assets/site.'+createHash('sha256').update(source).digest('hex')+'.webp';
      assert(source.equals(await readFile(path.join(dist,url))),file+' optimized URL mismatch');
      covers.push(url);
    }
  }
  return covers;
}

export function checkRoomCovers(product,expected,locale) {
  const images = [...walk(elements(product))].filter(node=>node.tag==='img' &&
    node.parent.attrs?.class==='room-covers' && ancestor(node,'id','product-room'));
  assert.deepEqual(images.map(node=>node.attrs['data-site-src'] ?? node.attrs.src),expected,locale+' challenge room covers');
}
