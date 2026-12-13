import {readFile, writeFile, mkdir, readdir} from 'node:fs/promises';
import path from 'node:path';
export async function splitProductPages(root) {
  for (const prefix of ['', 'en/']) {
    const file=path.join(root,prefix,'index.html');
    const html=await readFile(file,'utf8');
    const product=html.match(/<section class="story-scroll">[\s\S]*?<\/main>/)?.[0];
    if(!product)throw Error('Product source missing');
    const route='/'+prefix+'products/naepopquiz';
    let detail=html.replace(/<section class="hero hero-motto"[\s\S]*?(?=<section class="story-scroll">)/,'');
    detail=detail.replace(/<title>.*?<\/title>/, '<title>'+ (prefix?'Naepopquiz | Netmelon':'내팝퀴즈 | 네트멜론')+'</title>');
    detail=detail.replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="https://netmelonai.com'+route+'">');
    detail=detail.replace(/((?:href|src)=")(?!\/|https?:|data:|#|mailto:)([^"]+)"/g,'$1/'+prefix+'$2"');
    await mkdir(path.join(root,prefix,'products'),{recursive:true});
    await writeFile(path.join(root,prefix,'products/naepopquiz.html'),detail);
    const intro=html.match(/<p id="home-app-copy">.*?<\/p>/)?.[0]||'';
    const teaser='<section class="story-scroll"><article class="story-section home-product-intro"><div class="shell"><div class="hero-motto-copy"><h2>'+ (prefix?'Naepopquiz, a speaking training app':'내팝퀴즈, 말하기 훈련 앱')+'</h2>'+intro+'<a class="story-link" href="'+route+'">'+(prefix?'Discover Naepopquiz':'내팝퀴즈 알아보기')+'</a></div></div></article></section></main>';
    await writeFile(file,html.replace(product,teaser));
  }
  async function links(dir) {
    for(const item of await readdir(dir,{withFileTypes:true})){
      const f=path.join(dir,item.name);
      if(item.isDirectory())await links(f);
      else if(item.name.endsWith('.html')){
        let s=await readFile(f,'utf8');
        const en=path.relative(root,f).startsWith('en/');
        s=s.replace(/href="(?:\/en)?\/?#naepopquiz-app"/g,'href="/'+(en?'en/':'')+'products/naepopquiz"');
        await writeFile(f,s);
      }
    }
  }
  await links(root);
}
