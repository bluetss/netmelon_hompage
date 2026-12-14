// Media language is independent of interface copy. Add locale-specific sets
// only once the corresponding screenshots have been captured and reviewed.
export const screens = {
 feed:['홈피드','Home feed'],
 shadow:['쉐도잉','Shadowing'],
 studio:['스튜디오','Studio'],
 agent:['훈련 에이전트','Training agent']
};
export const clips = new Set(Object.keys(screens));
export function gallery(lang, initial){
 const en=lang==='en';
 const locale='ko';
 const base='/__design/direction/media/'+locale+'/';
 const keys=[initial,...Object.keys(screens).filter(k=>k!==initial)];
 const controls=Object.entries(screens).map(([key,label])=>
  `<button type="button" data-scene="${key}" aria-pressed="${initial===key}">${label[+en]}</button>`).join('');
 const frames=keys.map(key=>{
  const label=screens[key][+en];
  const source=base+key;
  const action=key==='agent'?(en?'View sequence':'과정 보기'):(en?'Play video':'영상 보기');
  const clip=clips.has(key)
   ? `<button class="play-scene" type="button" data-clip="${source}.mp4" aria-label="${en?'Play '+label:label+' 영상 보기'}">▷ ${action}</button>`
   : '';
  return `<div data-frame="${key}"${key===initial?'':' hidden'}><div class="scene-display"><img ${key===initial?'src':'data-poster'}="${source}.webp"  alt="${label}"></div>${clip}</div>`;
 }).join('');
 return `<div class="app-gallery"><div class="scene-controls" role="group" aria-label="${en?'App screens':'앱 화면'}">${controls}</div>${frames}</div>`;
}
