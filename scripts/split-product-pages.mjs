import {readFile, writeFile, mkdir, readdir} from 'node:fs/promises';
import path from 'node:path';
import {productEntryActions} from './product-entry-actions.mjs';
export async function splitProductPages(root) {
  for (const prefix of ['', 'en/']) {
    const file=path.join(root,prefix,'index.html');
    const html=await readFile(file,'utf8');
    const product=html.match(/<section class="story-scroll">[\s\S]*?<\/main>/)?.[0];
    if(!product)throw Error('Product source missing');
    const route='/'+prefix+'products/naepopquiz';
    let detail=html.replace(/<section class="hero hero-motto"[\s\S]*?(?=<section class="story-scroll">)/,'');
    const studio=detail.match(/<section class="product-feature" id="naepopquiz-studio"[\s\S]*?<\/section>/)?.[0];
    if(!studio)throw Error('Studio feature missing');
    const studioCard=studio.replace('class="product-feature"', 'class="story-section studio-panel product-overview stack-card"')
      .replace('class="product-feature-content"','class="story-content product-feature-content"');
    detail=detail.replace(studio,'').replace('</article>', '</article>'+studioCard)
      .replace('app-panel product-overview','app-panel product-overview stack-card');
    detail=detail.replace('<main>', '<main class="narrative-card-stack">');
    detail=detail.replace('<body>', '<body class="product-detail-page">');
    detail=detail.replace(/(<a class="lang-link" href=")[^"]+/, '$1'+(prefix?'/products/naepopquiz':'/en/products/naepopquiz'));
    detail=detail.replace(/<title>.*?<\/title>/, '<title>'+ (prefix?'Naepopquiz | Netmelon':'내팝퀴즈 | 네트멜론')+'</title>');
    detail=detail.replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="https://netmelonai.com'+route+'">');
    detail=detail.replace(/((?:href|src)=")(?!\/|https?:|data:|#|mailto:)([^"]+)"/g,'$1/'+prefix+'$2"');
    await mkdir(path.join(root,prefix,'products'),{recursive:true});
    await writeFile(path.join(root,prefix,'products/naepopquiz.html'),detail);
    const intro=html.match(/<p id="home-app-copy">.*?<\/p>/)?.[0]||'';
    const teaser='<section class="story-scroll"><article class="story-section home-product-intro"><div class="shell"><div class="hero-motto-copy"><h2>'+ (prefix?'Naepopquiz, a speaking training app':'내팝퀴즈, 말하기 훈련 앱')+'</h2>'+intro+'<a class="story-link" href="'+route+'">'+(prefix?'Discover Naepopquiz':'내팝퀴즈 알아보기')+'</a></div></div></article></section></main>';
    const home=html.replace(product,teaser).replace('<main>', '<main class="narrative-card-stack">')
      .replace('class="hero hero-motto"','class="hero hero-motto stack-card"')
      .replace('class="story-section home-product-intro"','class="story-section home-product-intro stack-card"');
    await writeFile(file,home);
  }
  async function links(dir) {
    for(const item of await readdir(dir,{withFileTypes:true})){
      const f=path.join(dir,item.name);
      if(item.isDirectory())await links(f);
      else if(item.name.endsWith('.html')){
        let s=await readFile(f,'utf8');
        s=productEntryActions(path.relative(root,f).split(path.sep).join('/'),s);
        const en=path.relative(root,f).startsWith('en/');
        s=s.replace(/href="(?:\/en)?\/?#naepopquiz-app"/g,'href="/'+(en?'en/':'')+'products/naepopquiz"');
        if(s.includes('class="narrative-card-stack"'))s=s.replace('</body>', '<script src="/scripts/card-stack.js" defer></script></body>');
        await writeFile(f,s);
      }
    }
  }
  await links(root);
}
