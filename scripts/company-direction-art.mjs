import {screenshots,demos} from './company-screen-gallery.mjs';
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

function homeDirection(html,screen,lang){
 const art=`<div class="voice" aria-hidden="true">
  ${voice(1080,123,340)}${voice(360,61,216)}
  <span lang="ko">말</span><span lang="en">Aa</span><span lang="ja">あ</span>
 </div>`;
 const lead=/(<p class="overview-copy"[^>]*>[\s\S]*?<\/p>)/;
 const actions=/(<div class="product-entry-buttons"[^>]*>[\s\S]*?<\/div>\s*<\/div>)/;
 if(!lead.test(html)||!actions.test(html))throw Error('Expected home introduction and app actions');
 const product='/__design/direction/'+lang+'-product-refined';
 return html.replace(/href="(?:\/en)?\/products\/naepopquiz"/g,'href="'+product+'"').replace(lead,'$1'+art).replace(actions,
  '$1<figure class="voice-product">'+screen+'</figure>');
}

export function directionArtwork(html,name,lang){
 if(name==='company')return html;
 if(name==='home')return homeDirection(html,screenshots(lang),lang);
 const script='<script defer src="/__design/direction/gallery.js"></script>';
 const page=html.replace('</head>',script+'</head>');
 let i=0;
 const result=page.replace(/<div class="product-card-media">(?:<figure[\s\S]*?<\/figure>)?<\/div>/g,()=>{
  const keys=i++===0?['feed','shadow']:['studio','agent'];
  return '<div class="product-card-media direction-product-media">'+demos(lang,keys)+'</div>';
 });
 if(i!==2)throw Error('Product artwork did not bind both cards');
 return result;
}
