// Local design review only: reuse the exact public product screenshots.
export function directionArtwork(html,name,productHtml,lang){
 const en=lang==='en';
 const images=[...productHtml.matchAll(/<img\b[^>]*data-site-src="[^\"]+"[^>]*>/g)].map((m,i)=>m[0].replace(/data-site-src="[^\"]+"/,'src="/__design/direction/screen-'+i+'.png"').replace('loading="lazy"','loading="eager"'));
 if(images.length!==2)throw Error('Expected the two existing product screenshots');
 const image=(i)=>images[i];
 if(name==='home'){
  const art=`<figure class="direction-connection" aria-label="${en?'Language expressions, training and creation in Naepopquiz':'여러 언어의 표현과 내팝퀴즈 훈련·제작 화면'}"><div class="direction-expressions" aria-hidden="true"><span lang="ko">나의 생각</span><span lang="en">My words.</span><span lang="ja">こんにちは。</span><span lang="es">Hola.</span></div><div class="direction-connection-images"><div class="direction-home-training">${image(0)}</div><div class="direction-home-studio">${image(1)}</div></div><div class="direction-wave" aria-hidden="true">${[12,24,40,20,56,32,64,44,24,48,32,16].map(h=>`<i style="--wave-height:${h}px"></i>`).join('')}</div><figcaption>${en?'Your words. Your training.':'나의 말로 이어지는 훈련.'}</figcaption></figure>`;
  if(!/<p class="overview-copy"[^>]*>/.test(html))throw Error('Home introduction missing');
  return html.replace(/(<p class="overview-copy"[^>]*>[\s\S]*?<\/p>)/,'$1'+art);
 }
 let i=0;
 const result=html.replace(/<div class="product-card-media">(?:<figure[\s\S]*?<\/figure>)?<\/div>/g,()=>{
  const studio=i===1;const screenshot=image(i++);
  return `<div class="product-card-media direction-product-media"><figure class="direction-device">${screenshot}</figure><figure class="direction-detail ${studio?'direction-detail-studio':'direction-detail-training'}"><div class="direction-detail-window">${screenshot}</div><figcaption>${studio?(en?'Start with what you want to say.':'말하고 싶은 내용에서 시작합니다.'):(en?'Listen to the words. Make them yours.':'듣고, 직접 말하는 훈련.')}</figcaption></figure></div>`;
 });
 if(i!==2)throw Error('Product artwork did not bind both cards');return result;
}
