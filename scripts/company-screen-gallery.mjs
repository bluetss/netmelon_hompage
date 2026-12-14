// The captured app language is Korean for both site locales.
export const screens = {
 feed:['홈피드','Home feed'],
 shadow:['쉐도잉','Shadowing'],
 studio:['스튜디오','Studio'],
 agent:['훈련 에이전트','Training agent']
};
const base='/__design/direction/media/ko/';
export function screenshots(lang){
 return Object.entries(screens).map(([key,labels])=>
  `<img src="${base+key}.webp" width="648" height="1404" loading="lazy" alt="${labels[Number(lang==='en')]}">`
 ).join('');
}
export function demos(lang,keys){
 const videos=keys.map(key=>
  `<video muted playsinline preload="none" width="432" height="936" poster="${base+key}.webp" data-src="${base+key}.mp4" aria-label="${screens[key][Number(lang==='en')]}"></video>`
 ).join('');
 return '<div class="demo-pair">'+videos+'</div>';
}
