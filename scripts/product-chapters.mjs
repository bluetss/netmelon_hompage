import {languageList} from './company-languages.mjs';

const devices=[
 {model:'duo',name:'iPhone Duo',films:['duo','duo-open']},
 {model:'fold',name:'Galaxy Z Fold8',films:['fold-cover','fold']}
];
export const deviceFilms=devices.flatMap(device=>device.films).concat('watch-apple','watch-wear','car-bluetooth','tablet-classroom','challenge-room','offline-play','lock-screen');

export function productChapters(locale,studio,studioOrigin){
 const t=(ko,en)=>locale==='ko'?ko:en;
 const recording=(chapter,asset,label)=>`<div class="device-frame"><div class="device-rim"><video muted playsinline preload="none" loop class="${chapter}-film" data-recording poster="/media/ko/${asset}.webp" data-clip="/media/ko/${asset}.mp4" aria-label="${label}"></video></div></div>`;
 const steps=rows=>`<ol class="chapter-path">${rows.map(([a,b])=>`<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol>`;
 const watches=['Apple Watch','Wear OS'];
 const devicePages=names=>`<div class="device-pages" role="group" aria-label="${t('기기 선택','Choose device')}">
 ${names.map((name,i)=>`<button type="button" aria-pressed="${i===0}">${name}</button>`).join('')}</div>`;
 const watch=(name,i)=>`<figure data-watch="${i?'galaxy':'apple'}" aria-label="${name}">
 <div class="watch-stage">
  <div class="watch-body">
   <video muted playsinline preload="none" loop class="watch-film" poster="/media/ko/watch-${i?'wear':'apple'}.webp" data-clip="/media/ko/watch-${i?'wear':'apple'}.mp4" aria-label="${i?t('Wear OS에서 훈련 일시정지와 재생','Pause and resume training on Wear OS'):t('Apple Watch에서 훈련 문장과 재생 상태 확인','Training cues and playback on Apple Watch')}"></video>
  </div>
 </div>
 </figure>`;
 const chapters=[
 ['devices',t('최신 폴더블에서 만나는 내팝퀴즈','Naepopquiz on the latest foldables'),t('접어도 펼쳐도, 내 페이스로 쉐도잉','Shadow at your own pace, folded or open'),
 t('접었을 때는 한 문장을 화면 가득 띄우고 따라 말해 보세요. 펼치면 옆에 있는 훈련 목록에서 다시 말하고 싶은 문장을 바로 고를 수 있어요.','Focus on one sentence in full screen on the cover display and say it aloud. Unfold your phone to pick a sentence to repeat from the list alongside it.'),
 `<div class="fold-preview" role="group" aria-label="${t('기기별 앱 화면','App screens by device')}" tabindex="0">
 ${devices.map(({model,name,films})=>`<figure data-model="${model}">
 <button class="device-turn" type="button" aria-label="${name} · ${t('펼친 화면 보기','Show unfolded screen')}" data-open="${name} · ${t('펼친 화면 보기','Show unfolded screen')}" data-close="${name} · ${t('접은 화면 보기','Show cover screen')}">
 <span class="device-axis" aria-hidden="true">
  <span class="hinged-panel">
   <span class="fold-frame cover"><video muted playsinline preload="none" poster="/media/ko/${films[0]}.webp" data-clip="/media/ko/${films[0]}.mp4"></video></span>
   <span class="inside-left"><canvas></canvas></span>
  </span>
  <span class="fold-frame inside"><video muted playsinline preload="none" poster="/media/ko/${films[1]}.webp" data-clip="/media/ko/${films[1]}.mp4"></video></span>
 </span>
 </button>
 <figcaption>${name}</figcaption></figure>`).join('')}</div>
 ${devicePages(devices.map(d=>d.name))}`],
 ['watch',t('스마트워치','Smartwatches'),t('휴대폰은 주머니에, 쉐도잉은 손목에서','Keep your phone in your pocket as you shadow'),
 t('휴대폰에서 쉐도잉을 시작하고 한 문장씩 따라 말해 보세요. Apple Watch 또는 Wear OS 기반의 Galaxy Watch에서 훈련을 멈추고 이어갈 수 있어요. Apple Watch에서는 지금 말할 문장도 확인할 수 있어요.','Start shadowing on your phone and repeat each line aloud. Pause and resume from Apple Watch or a Wear OS watch such as Galaxy Watch. On Apple Watch, you can also read the current line.'),
 `<div class="watch-preview" tabindex="0" role="group" aria-label="${t('스마트워치 재생 제어','Watch playback')}">
 ${watches.map(watch).join('')}</div>
 ${devicePages(watches)}`],
 ['car',t('차량 블루투스','Car Bluetooth'),t('차 안에서도 한 문장씩 따라 말해 보세요','Shadow one sentence at a time in your car'),
 t('주차 중에 휴대폰을 차량 블루투스에 연결하고 쉐도잉을 시작하세요. 차량 스피커에서 나오는 문장을 듣고 따라 말하거나, 듣기만 모드로 대화를 이어서 들을 수 있어요.','While parked, connect your phone to your car via Bluetooth and start shadowing. Listen through the car speakers and repeat each line aloud, or switch to Listen Only to hear the conversation straight through.'),
 `<div class="car-console"><video muted playsinline preload="none" loop class="car-film" poster="/media/ko/car-bluetooth.webp" data-clip="/media/ko/car-bluetooth.mp4" aria-label="${t('차량 블루투스 화면에서 듣기만 훈련을 일시정지하고 문장을 앞뒤로 이동하는 모습','Pausing Listen Only and moving between sentences on the car Bluetooth screen')}"></video></div>`],
 ['tablet',t("학교 수업 · 챌린지룸","In the classroom · Challenge rooms"),t("우리 반 말하기 수업도 태블릿으로","Bring speaking practice into the classroom"),
 t("선생님이 알려 준 훈련 코드로 챌린지룸에 들어가세요. 학교에서 함께 쓰는 태블릿으로 오늘의 과제를 열고, 수업에서 배운 표현을 따라 말해 보세요.","Enter the study code from your teacher to join the challenge room. Open today’s assignment on a shared school tablet and repeat the expressions you learned in class."),
 `<div class="tablet-frame"><video muted playsinline preload="none" loop class="tablet-film" poster="/media/ko/tablet-classroom.webp" data-clip="/media/ko/tablet-classroom.mp4" aria-label="${t('Galaxy Tab에서 예시 훈련 코드를 입력하는 모습','Entering an example study code on Galaxy Tab')}"></video></div>`],
 ['room',t('챌린지룸','Challenge rooms'),t('혼자보다 함께, 말하기에 도전하세요.','Take on a speaking challenge together.'),
 t('관심 있는 챌린지룸에 참여하거나 직접 만들어 보세요. 같은 목표를 가진 사람들과 함께 말하기 훈련을 이어갈 수 있습니다.','Join a challenge room that interests you or create your own. Keep speaking with people who share your goal.'),
 `<div class="room-stage">
   <div aria-hidden="true" class="room-covers">${[1,2,3,4].map(n=>`<img loading="lazy" decoding="async" alt="" src="/media/ko/room-cover-${n}.webp">`).join('')}</div>
   <div class="device-frame"><div class="device-rim"><video muted playsinline preload="none" loop class="room-film" poster="/media/ko/challenge-room.webp" data-clip="/media/ko/challenge-room.mp4" aria-label="${t('챌린지룸에서 카페 주문 미션을 선택하고 영어로 따라 말하는 모습','Choosing a coffee order mission and shadowing it in English')}"></video></div></div>
 </div>`],
 ['premium',t('무료 · 프리미엄','Free · Premium'),t('프리미엄으로 훈련에 몰입하세요.','Stay focused with Premium.'),
 t('화면을 꺼도 광고 없이 듣고, 나만의 대화를 만들어 따라 말하세요.','Keep listening without ads when your screen is off. Create conversations in Studio and plan your next session with the training agent.'),
 `<table class="plan-compare" aria-labelledby="chapter-premium">
   <thead><tr><th scope="col">${t('앱 기능','App features')}</th><th scope="col">${t('무료','Free')}</th><th scope="col">${t('프리미엄','Premium')}</th></tr></thead>
   <tbody>${[
     [t('듣기·쉐도잉','Listening & shadowing'),true],
     [t('기본 음성','Standard voices'),true],
     [t('고급 음성','Advanced voices'),t('대상자 체험','Eligible trial')],
     [t('광고 없는 재생','Ad-free playback'),false],
     [t('잠금화면 재생','Lock screen & background play'),false],
     [t('스튜디오 콘텐츠 생성','Studio content creation'),false],
     [t('훈련 에이전트 · 계획 생성','Training agent plans'),false],
     [t('오프라인 저장','Offline saves'),false],
     [t('크레딧 구매','Credit packs'),false]
   ].map(([feature,free])=>{
     const yes=`<span class="plan-check" role="img" aria-label="${t('이용 가능','Available')}">✓</span>`;
     const no=`<span role="img" aria-label="${t('이용 불가','Unavailable')}">—</span>`;
     return `<tr><th scope="row">${feature}</th><td>${free===true?yes:free||no}</td><td>${yes}</td></tr>`;
   }).join('')}</tbody>
 </table>
 <p class="plan-credit">${t('스튜디오와 훈련 에이전트는 제공량을 함께 사용해요. 유료 구독 중에는 크레딧을 추가로 구매할 수 있어요.','Studio and the training agent share your allowance each billing period. You can buy extra credits with a paid subscription.')}</p>
 <a class="story-link plan-subscribe" data-company-action="primary" href="${studioOrigin}/billing">${t('프리미엄 구독하기','Subscribe to Premium')}</a>`],
 ['offline',t('프리미엄 · 앱','Premium · App'),t('인터넷 없이도 훈련을 이어가세요.','Keep training without a connection.'),
 t('비행기 안에서도, 신호가 끊긴 지하철에서도 미리 저장해 둔 대화를 오프라인 보관함에서 열어 듣고 따라 말하세요.','On a flight or a subway with no signal, open a saved conversation in your offline library and shadow each line.'),
 recording('offline','offline-play',t('오프라인 보관함에서 저장한 대화 재생하기','Playing a saved conversation from the offline library'))],
 ['controls',t('프리미엄 · 잠금화면','Premium · Lock screen'),t('화면을 잠가도 훈련은 계속됩니다.','Control playback at a glance'),
 t('백그라운드 재생을 켜면 다른 앱을 쓰거나 화면을 잠가도 대화가 이어져요. 잠금화면에서 잠시 멈추거나 다음 문장으로 넘어가세요.','Turn on background playback to keep listening while using other apps. Pause or skip to the next sentence from the lock screen.'),
 recording('controls','lock-screen',t('잠금화면에서 훈련 재생 제어하기','Controlling playback from the lock screen'))],
 ['channel',t('스튜디오','Studio'),t('내가 만든 콘텐츠가 누군가의 훈련으로','Turn your content into someone else’s training'),
 t('스튜디오에서 만든 콘텐츠를 채널에 공개하세요. 게시물로 다음 훈련을 소개하고 댓글에서 구독자와 이야기를 이어 가세요.','Publish Studio content on your channel. Introduce the next session in a post and keep the conversation going in comments.'),
 recording('channel','studio',t('스튜디오에서 대화 콘텐츠 만들기','Creating a conversation in Studio'))+`<a class="story-link" data-company-action="secondary" href="${locale==='en'?'/en':''}/creators">${t('크리에이터 안내','Creator guide')}</a>${studio}`],
  ['platforms',t('앱과 웹','App and web'),t('브라우저에서 발견하고, 앱에서 소리 내어','Explore online. Speak in the app.'),
 t('브라우저에서는 홈피드를 둘러보고 콘텐츠를 들어 보세요. 직접 목소리로 답하는 퀴즈와 오프라인 재생은 앱에서 이용할 수 있어요.','Browse the feed and listen in your browser. Switch to the app for spoken quizzes and offline playback.'),
 steps([[t('웹','Web'),t('홈피드 · 듣기 · 스튜디오','Feed · Listening · Studio')],[t('Android와 iPhone','Android and iPhone'),t('쉐도잉 · 말하기 퀴즈 · 시스템 플레이어','Shadowing · Spoken quizzes · System player')],[t('프리미엄 앱','Premium in the app'),t('지원 콘텐츠 오프라인 저장','Offline downloads for eligible content')]])+languageList(locale).replace('class="language-open" hidden','class="language-open"')]
 ];
 return chapters.map(([id,label,title,body,scene])=>`<section class="product-chapter" id="product-${id}" data-company-card aria-labelledby="chapter-${id}">
 <div class="chapter-copy"><p>${label}</p><${id==='devices'?'h1':'h2'} id="chapter-${id}" data-company-component="section-title">${title}</${id==='devices'?'h1':'h2'}><p data-company-component="body">${body}</p></div>
 <div class="chapter-scene">${scene}</div></section>`).join('');
}
