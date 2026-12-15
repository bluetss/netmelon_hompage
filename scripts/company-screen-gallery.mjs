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
// One image sheet for both locales. The waves illustrate speech, not microphone input.
function playbackArt(){
 const cover=(place)=>`<span class="record-sleeve ${place}"><img src="${base}places.webp" width="768" height="768" alt="" decoding="async"></span>`;
 return `<div class="playback-art" aria-hidden="true">
  <svg viewBox="0 0 610 180" focusable="false">
   <defs>
    <linearGradient id="voice-spectrum">
     <stop stop-color="#4289ed"/><stop offset=".24" stop-color="currentColor"/>
     <stop offset=".7" stop-color="#3288ed"/><stop offset="1" stop-color="currentColor"/>
    </linearGradient>
    <path id="voice-line" d="M0 90 C20 90 29 66 41 90 S60 132 75 90 S94 6 108 90 S131 165 147 90 S169 37 193 90 S234 90 306 90 S397 120 421 90 S446 31 463 90 S490 182 510 90 S535 14 552 90 S579 90 610 90"/>
   </defs>
   <g fill="none" stroke="url(#voice-spectrum)" stroke-linecap="round">
    <use href="#voice-line" class="echo" stroke-width="10"/>
    <use href="#voice-line" class="ripple" stroke-width="2"/>
    <use href="#voice-line" class="signal" stroke-width="4"/>
    <use href="#voice-line" class="spark" stroke-width="5" stroke-dasharray="1 13"/>
   </g>
  </svg>
  <span class="record-pair morning">${cover('coffee')}${cover('rail')}</span>
  <span class="record-pair evening">${cover('coast')}${cover('tokyo')}</span>
 </div>`;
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
