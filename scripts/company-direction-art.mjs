// Local design review only: reuse the exact public product screenshots.
export function directionArtwork(html,name,productHtml,lang){
 const en=lang==='en';
 if(name==='home'||name==='company'){
  const photo=name==='company';
  const art=`<img class="direction-connection${photo?' direction-conversation':''}" src="/__design/direction/${name}.png" width="${photo?1672:1774}" height="${photo?941:887}" alt="">`;
  const lead=/(<p class="overview-copy"[^>]*>[\s\S]*?<\/p>)/;
  if(!lead.test(html))throw Error(name+' introduction missing');
  return html.replace(lead,'$1'+art);
 }
 const images=[...productHtml.matchAll(/<img\b[^>]*data-site-src="[^\"]+"[^>]*>/g)].map((m,i)=>m[0].replace(/data-site-src="[^\"]+"/,'src="/__design/direction/screen-'+i+'.png"').replace('loading="lazy"','loading="eager"'));
 if(images.length!==2)throw Error('Expected the two existing product screenshots');
 const image=(i)=>images[i];
 let i=0;
 const result=html.replace(/<div class="product-card-media">(?:<figure[\s\S]*?<\/figure>)?<\/div>/g,()=>{
  const studio=i===1;const screenshot=image(i++);
  return `<div class="product-card-media direction-product-media"><figure class="direction-device">${screenshot}</figure><figure class="direction-detail ${studio?'direction-detail-studio':'direction-detail-training'}"><div class="direction-detail-window">${screenshot}</div><figcaption>${studio?(en?'Start with what you want to say.':'말하고 싶은 내용에서 시작합니다.'):(en?'Listen to the words. Make them yours.':'듣고, 직접 말하는 훈련.')}</figcaption></figure></div>`;
 });
 if(i!==2)throw Error('Product artwork did not bind both cards');return result;
}
