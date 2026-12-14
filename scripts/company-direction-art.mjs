// Two responses with the same syllable envelope and a slight phase shift.
// Decorative only. No microphone, playback controls or sampled voice data.
function voice(width, count, height) {
 const middle=height/2;
 const tracks=[0,1].map(layer=>{
  const bars=Array.from({length:count},(_,i)=>{
   const x=(i+1)/(count+1);
   const t=x-layer*.065;
   const peak=(at,spread)=>Math.exp(-(((t-at)/spread)**2));
   const envelope=.68*peak(.28,.068)+peak(.48,.085)+.55*peak(.67,.052);
   const y=middle+height*(layer?1:-1)*(.14*Math.sin(2*Math.PI*x)+.055);
   const half=2+height*.245*envelope*(.74+.26*Math.cos(59*t));
   return `M${(x*width).toFixed(1)} ${(y-half).toFixed(1)}v${(2*half).toFixed(1)}`;
  }).join('');
  return `<path class="voice-track" d="${bars}"/>`;
 }).join('');
 return `<svg viewBox="0 0 ${width} ${height}" fill="none" stroke-linecap="round" stroke-width="${width/count*.53}">${tracks}</svg>`;
}

function homeDirection(html,screen){
 const art=`<div class="voice" aria-hidden="true">
  ${voice(1080,123,340)}${voice(360,61,216)}
  <span lang="ko">말</span><span lang="en">Aa</span><span lang="ja">あ</span>
 </div>`;
 const lead=/(<p class="overview-copy"[^>]*>[\s\S]*?<\/p>)/;
 const actions=/(<div class="product-entry-buttons"[^>]*>[\s\S]*?<\/div>\s*<\/div>)/;
 if(!lead.test(html)||!actions.test(html))throw Error('Expected home introduction and app actions');
 return html.replace(lead,'$1'+art).replace(actions,
  '$1<figure class="voice-product"><div aria-hidden="true">'+voice(720,81,360)+'</div>'+screen+'</figure>');
}
// Local design review only: reuse the exact public product screenshots.
export function directionArtwork(html,name,productHtml,lang){
 const en=lang==='en';
 if(name==='company')return html;
 const images=[...productHtml.matchAll(/<img\b[^>]*data-site-src="[^\"]+"[^>]*>/g)].map((m,i)=>m[0].replace(/data-site-src="[^\"]+"/,'src="/__design/direction/screen-'+i+'.png"').replace('loading="lazy"','loading="eager"'));
 if(images.length!==2)throw Error('Expected the two existing product screenshots');
 const image=(i)=>images[i];
 if(name==='home')return homeDirection(html,image(0));
 let i=0;
 const result=html.replace(/<div class="product-card-media">(?:<figure[\s\S]*?<\/figure>)?<\/div>/g,()=>{
  const studio=i===1;const screenshot=image(i++);
  return `<div class="product-card-media direction-product-media"><figure class="direction-device">${screenshot}</figure><figure class="direction-detail ${studio?'direction-detail-studio':'direction-detail-training'}"><div class="direction-detail-window">${screenshot}</div><figcaption>${studio?(en?'Start with what you want to say.':'말하고 싶은 내용에서 시작합니다.'):(en?'Listen to the words. Make them yours.':'듣고, 직접 말하는 훈련.')}</figcaption></figure></div>`;
 });
 if(i!==2)throw Error('Product artwork did not bind both cards');return result;
}
