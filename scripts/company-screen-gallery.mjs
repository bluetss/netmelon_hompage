import {languageList} from './company-languages.mjs';
// The captured app language is Korean for both site locales.
export const screens = {
 feed:['홈피드에서 고른 대화와 이어지는 훈련','From the home feed to continuous practice'],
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
export function demo(lang,key){
 const label=screens[key][Number(lang==='en')];
 const video=`<video muted playsinline preload="none" width="432" height="936" poster="${base+key}.webp" data-src="${base+key}.mp4" aria-label="${label}"></video>`;
 return `<div class="product-card-media direction-product-media"><div class="product-demo">${deviceFrame(key,video)}</div></div>`;
}
export const copy={
 languages:{
  ko:['어떤 언어로 말해볼까요?','영어로 말하기를 훈련하면서 한국어로 문장의 뜻을 확인할 수 있습니다.'],
  en:['Speak in one language.<br>Understand in another.','Practice speaking English while reading what each sentence means in Korean.']
 },
 feed:{
  ko:['음악을 듣듯,<br>외국어를 말하세요.','취향과 훈련 기록에 맞는 콘텐츠를 추천합니다. 자동 재생을 켜면 다음 대화가 끊김 없이 이어집니다. 재생 버튼을 한 번만 누르고 듣고 따라 말해 보세요.'],
  en:['Speak a new language<br>like you listen to music.','Get recommendations based on your interests and practice history. Turn on autoplay and press play once. Listen and speak along as one conversation flows into the next.']
 },
 shadow:{
  ko:['듣고, 따라 말하고,<br>내 것으로.','한 문장씩 듣고 목소리의 리듬에 맞춰 따라 말하세요. 입에 익을 때까지 원하는 문장을 반복할 수 있어요.'],
  en:['Listen, speak along,<br>make it yours.','Follow the rhythm of each sentence as you speak along. Repeat any line until it feels natural.']
 },
 agent:{
  ko:['나만의 훈련 에이전트','어떤 상황에서 무슨 말을 하고 싶은지 알려주세요. 목표에 맞는 훈련 계획을 세우고, 진행 상황을 확인할 수 있어요.'],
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
