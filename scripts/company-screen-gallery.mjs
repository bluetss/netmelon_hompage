import {languageList} from './company-languages.mjs';
// The captured app language is Korean for both site locales.
export const screens = {
 feed:['홈피드','Home feed'],
 shadow:['쉐도잉','Shadowing'],
 studio:['스튜디오','Studio'],
 languages:['언어 선택','Language selection'],
 agent:['훈련 에이전트','Training agent']
};
const base='/__design/direction/media/ko/';
function deviceFrame(key,media){
 return `<span class="device-frame" data-screen="${key}"><span class="device-rim">${media}</span></span>`;
}
export function screenshots(lang){
 return Object.entries(screens).filter(([key])=>key!=='languages').map(([key,labels])=>deviceFrame(key,
  `<img src="${base+key}.webp" width="648" height="1404" loading="lazy" alt="${labels[Number(lang==='en')]}">`
 )).join('');
}
// Decorative album covers for the first step of the shared phone stage.
function playbackArt(){
 const bars=Array.from({length:61},(_,i)=>{
  const h=Math.round(6+Math.abs(Math.sin(i*.72))*(36+31*Math.cos(i*.34)));
  return `<rect class="beat-bar" x="${i*10+2}" y="${-h/2}" width="5" height="${h}" rx="2.5" style="--beat:${i%9}"/>`;
 }).join('');
 return `<svg class="playback-art" aria-hidden="true" focusable="false" viewBox="0 0 610 440">
  <g transform="translate(0 220)" fill="currentColor">${bars}</g>
  <g transform="translate(34 48) rotate(-12 70 70)">
   <g class="playback-cover">
    <rect width="140" height="140" rx="24" fill="#ffb761"/>
    <circle cx="68" cy="73" r="54" fill="#ff805b"/>
    <path d="M87 60h13a15 15 0 0 1 0 30H87" fill="none" stroke="#fff4dc" stroke-width="8"/>
    <path d="M31 54h64v22a32 32 0 0 1-64 0Z" fill="#fff4dc"/>
    <ellipse cx="63" cy="55" rx="32" ry="8" fill="#703c36"/>
    <path d="M56 43c-11-10 9-12 0-23m16 24c-10-9 7-12 1-19" fill="none" stroke="#fff4dc" stroke-width="4" stroke-linecap="round"/>
    <rect x="21" y="107" width="88" height="6" rx="3" fill="#703c36"/>
   </g>
  </g>
  <g transform="translate(439 257) rotate(11 70 70)">
   <g class="playback-cover voyage">
    <rect width="140" height="140" rx="24" fill="#7a8cf6"/>
    <circle cx="97" cy="40" r="19" fill="#ffe58a"/>
    <path d="M0 86Q29 71 65 86T140 85V116Q140 140 116 140H24Q0 140 0 116Z" fill="#124e66"/>
    <path d="M20 90h96l-19 18H39ZM62 22v61H21Z" fill="#fff8e7"/>
    <path d="M69 37v46h33Z" fill="#54edce"/>
    <path d="M19 115q14-7 26 0t25 0 25 0 26 0" fill="none" stroke="#54edce" stroke-width="5" stroke-linecap="round"/>
   </g>
  </g>
 </svg>`;
}
export function demo(lang,key){
 const label=screens[key][Number(lang==='en')];
 const video=`<video muted playsinline preload="none" width="432" height="936" poster="${base+key}.webp" data-src="${base+key}.mp4" aria-label="${label}"></video>`;
 return `<div class="product-card-media direction-product-media"><div class="product-demo">${key==='shadow'?playbackArt():''}${deviceFrame(key,video)}</div></div>`;
}
export const copy={
 shadow:{
  ko:['한 번의 재생으로,<br>끝없이 이어지는 말하기.','취향과 훈련 기록에 맞춰 새로운 콘텐츠를 추천합니다. 자동 재생을 켜고, 이어지는 대화를 듣고 따라 말하세요.'],
  en:['Press play once.<br>Keep speaking.','Discover conversations picked for your interests and practice history. Turn on autoplay and speak along as one conversation flows into the next.']
 },
 languages:{
  ko:['원하는 언어로 말하고,<br>익숙한 언어로 이해하세요.','영어로 말하기를 훈련하면서 한국어로 문장의 뜻을 확인할 수 있습니다.'],
  en:['Speak in one language.<br>Understand in another.','Practice speaking English while reading what each sentence means in Korean.']
 },
 feed:{
  ko:['SNS처럼, 훈련 콘텐츠를 바로 발견하세요','홈피드를 둘러보다 마음에 드는 대화를 고르세요. 듣고 따라 말하는 훈련을 바로 시작할 수 있어요.'],
  en:['Discover new ways to practice in your feed','Scroll through conversations, pick one that interests you and start shadowing right away.']
 },
 agent:{
  ko:['훈련 에이전트와 함께 훈련 계획을 세워보세요','어떤 상황에서 무슨 말을 하고 싶은지 알려주세요. 내 목표에 맞는 대화를 준비하고, 훈련 진행 상황을 확인할 수 있어요.'],
  en:['Plan your practice with the training agent','Describe the situation and what you want to say. Prepare a conversation for your goal and track your progress.']
 }
};
export function featureCard(lang,key){
 const [heading,description]=copy[key][lang];
 return `<section class="story-section product-overview stack-card" id="naepopquiz-${key}" aria-labelledby="${key}-heading" data-company-card data-company-component="content-item">
  <div class="story-content product-card-content">
   <div class="product-card-copy">
    <h2 id="${key}-heading" data-company-component="section-title">${heading}</h2>
    <p data-company-component="body">${description}</p>
    ${key==='languages'?languageList(lang):''}
   </div>
   ${demo(lang,key)}
  </div>
 </section>`;
}
