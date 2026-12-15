import {appendFile,copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {studyPage} from './company-art-studies.mjs';
import {directionArtwork} from './company-direction-art.mjs';
import {screens} from './company-screen-gallery.mjs';

// Publish the selected artwork only. The comparison shell stays local.
export async function prepareDesign(root,dist) {
  const source=join(root,'docs/design/previews');
  const media=join(dist,'media/ko');
  await mkdir(media,{recursive:true});
  await copyFile(join(source,'media/ko/places.webp'),join(media,'places.webp'));
  for(const key of Object.keys(screens)) for(const ext of ['webp','mp4']) {
    const file=key+'.'+ext;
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
