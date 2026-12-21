import {appendFile,copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {studyPage} from './company-art-studies.mjs';
import {directionArtwork} from './company-direction-art.mjs';
import {addHeaderInstall} from './product-entry-actions.mjs';
import {productChapters,deviceFilms} from './product-chapters.mjs';
import {screens} from './company-screen-gallery.mjs';

// Publish the selected artwork only. The comparison shell stays local.
export async function prepareDesign(root,dist) {
  const source=join(root,'docs/design/previews');
  await copyFile(join(root,'scripts/product-chapters.js'),join(dist,'scripts/product-chapters.js'));
  await copyFile(join(root,'scripts/agent-mascot-handoff.mjs'),join(dist,'scripts/agent-mascot-handoff.mjs'));
  await appendFile(join(dist,'styles/company-layout.css'),'\n'+await readFile(join(root,'styles/product-chapters.css'),'utf8'));
  await appendFile(join(dist,'styles/company-layout.css'),'\n'+await readFile(join(root,'styles/premium-story.css'),'utf8'));
  const media=join(dist,'media/ko');
  await mkdir(media,{recursive:true});
  for(const key of [...Object.keys(screens),...deviceFilms]) for(const ext of ['webp','mp4']) {
    const file=key+'.'+ext;
    await copyFile(join(source,'media/ko',file),join(media,file));
  }
  for(const n of [1,2,3,4]) {
    const file=`room-cover-${n}.webp`;
    await copyFile(join(source,'media/ko',file),join(media,file));
  }
  for(const script of ['particles.js','product-study.js'])
    await copyFile(join(source,script),join(dist,'scripts',script));
  const icon=await readFile(join(root,'images/shared-icons/npq-brand.80fa4bff6cc8b32c.svg'));
  const sheet=await readFile(join(source,'install-sheet.mjs'),'utf8');
  await writeFile(join(dist,'scripts/install-sheet.mjs'),sheet.replace(
    '/__design/direction/npq-brand.svg','data:image/svg+xml;base64,'+icon.toString('base64')));
  for(const css of ['refined-direction.css','studies.css','product-study.css'])
    await appendFile(join(dist,'styles/company-layout.css'),'\n'+await readFile(join(source,css),'utf8'));
}

export function composeDesign(page) {
  const lang=page.route.startsWith('en/')?'en':'ko';
  const prefix=lang==='en'?'en/':'';
  if(page.route===prefix+'index.html'){
    page.html=studyPage(directionArtwork(page.html,'home',lang),'b')
      .replaceAll('/__design/direction/'+lang+'-product-refined','/'+prefix+'products/naepopquiz');
  }
  if(page.route===prefix+'products/naepopquiz.html'){
    page.html=directionArtwork(page.html,'product',lang)
      .replace('<main ', '<main data-product-study="a" ');
    page.cards+=3;
  }
  if(page.html.includes('id="app-install-dialog"'))
    page.html=page.html.replace('</head>','<script type="module" src="/scripts/install-sheet.mjs"></script></head>');
  page.html=page.html.replaceAll('/__design/direction/media/','/media/')
    .replaceAll('/__design/direction/particles.js','/scripts/particles.js')
    .replaceAll('/__design/direction/gallery.js','/scripts/product-study.js');
  if(page.html.includes('/__design/')) throw Error('Comparison link on '+page.route);
}

// Transfer the generated tour to the home route before building the product chapters.
export async function composeProductJourney(dist, pages, studioOrigin) {
  for (const prefix of ['', 'en/']) {
    const locale=prefix?'en':'ko';
    const home=prefix+'index.html', product=prefix+'products/naepopquiz.html';
    const source=await readFile(join(dist,product),'utf8');
    const tour=source.match(/<main [^>]*>([\s\S]*?)<\/main>/)?.[1];
    if(!tour || (tour.match(/<video /g)||[]).length!==5) throw Error('Incomplete product tour');
    const intro=tour.replaceAll('home-app-','tour-app-').replace('<h1 ','<h2 ').replace('</h1>','</h2>')
      .replace(/<a class="story-link product-install-action"[^>]*>[^<]*<\/a>/,'');
    const landing=await readFile(join(dist,home),'utf8');
    await writeFile(join(dist,home),landing.replace('<main ', '<main data-product-study="a" ')
      .replace('</main>',()=>intro+'</main>')
      .replace('</head>','<script defer src="/scripts/product-study.js"></script></head>'));
    const studio=tour.match(/<a [^>]*data-studio-entry[^>]*>[^<]*<\/a>/)?.[0];
    if(!studio)throw Error('Missing Studio entry');
    const chapters=productChapters(locale,studio,studioOrigin);
    const detail=source.replace(tour,()=>chapters)
      .replace('data-product-study="a"', 'data-product-chapters')
      .replace('/scripts/product-study.js','/scripts/product-chapters.js')
      .replace('</head>','<script type="module" data-agent-handoff-runtime src="/scripts/agent-mascot-handoff.mjs"></script></head>');
    await writeFile(join(dist,product),addHeaderInstall(product,detail,{fixedProduct:true}));
    pages.find(p=>p.route===home).cards+=5;
    pages.find(p=>p.route===product).cards=(chapters.match(/data-company-card/g)||[]).length;
  }
}
