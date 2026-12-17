import {languageList} from './company-languages.mjs';

const devices=[
 {model:'duo',name:'iPhone Duo',films:['duo','duo-open']},
 {model:'fold',name:'Galaxy Z Fold8',films:['fold-cover','fold']}
];
export const deviceFilms=devices.flatMap(device=>device.films).concat('watch-apple');

export function productChapters(locale,studio){
 const t=(ko,en)=>locale==='ko'?ko:en;
 const title=t('카페에서 주문하기','Ordering at a café');
 const bars=Array.from({length:35},(_,i)=>`<i style="--level:${Math.round(18+72*Math.abs(Math.sin(i*.56)*Math.cos(i*.14)))}%"></i>`).join('');
 const wave=`<div class="chapter-wave" aria-hidden="true">${bars}</div>`;
 const steps=rows=>`<ol class="chapter-path">${rows.map(([a,b])=>`<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol>`;
 const remote=(classes,caption)=>`<div class="remote ${classes}">
 <strong>${title}</strong>${wave}
 <button type="button" data-remote data-pause="${t('예시 일시 정지','Pause illustration')}" data-play="${t('예시 재생','Play illustration')}" aria-label="${t('예시 재생','Play illustration')}"><span aria-hidden="true"></span></button></div><small>${caption}</small>`;
 const watches=['Apple Watch','Galaxy Watch'];
 const devicePages=names=>`<div class="device-pages" role="group" aria-label="${t('기기 선택','Choose device')}">
 ${names.map((name,i)=>`<button type="button" aria-pressed="${i===0}">${name}</button>`).join('')}</div>`;
 const watch=(name,i)=>`<figure data-watch="${i?'galaxy':'apple'}" aria-label="${name}">
 <div class="watch-stage">
  <div class="watch-body">
   ${!i?`<video muted playsinline preload="none" loop class="watch-film" poster="/media/ko/watch-apple.webp" data-clip="/media/ko/watch-apple.mp4" aria-label="${t('Apple Watch에서 훈련 문장과 재생 상태 확인','Training cues and playback on Apple Watch')}"></video>`:`   <div class="watch-face">
    <img src="/images/shared-icons/app-favicon.80fa4bff6cc8b32c.svg" alt="${t('내팝퀴즈','Naepopquiz')}" draggable="false">
    <strong>${t('점심 약속','Lunch plans')}</strong>
    <div class="watch-transport">
     <button type="button" data-watch-play data-pause="${t('예시 일시 정지','Pause demo')}" data-play="${t('예시 재생','Play demo')}" aria-label="${t('예시 일시 정지','Pause demo')}"><span></span></button>
    </div>
    ${wave}
   </div>`}
  </div>
 </div>
 </figure>`;
 const chapters=[
 ['devices',t('최신 폴더블에서 만나는 내팝퀴즈','Naepopquiz on the latest foldables'),t('접으면 한 문장에 집중하고, 펼치면 대화를 한눈에','Unfold a wider view of Naepopquiz'),
 t('작은 화면에서는 한 문장씩 듣고 따라 말하세요. 넓은 화면에서는 문장과 훈련 목록을 나란히 보며 이어서 말해 보세요.','Focus on one line at a time in full screen on the cover display. Unfold and use the standard view to see your sentence and training list side by side.'),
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
 ['watch',t('스마트워치 · 재생 제어 예시','Smartwatch playback demo'),t('손목에서 잠깐 멈추고, 다시 듣고','Pause and resume from your wrist'),
 t('Apple Watch에서는 문장을 보며, Galaxy Watch에서는 미디어 버튼으로 휴대폰 재생을 조절하세요.','Control phone playback from either watch. Apple Watch also shows the current line.'),
 `<div class="watch-preview" tabindex="0" role="group" aria-label="${t('스마트워치 재생 제어 예시','Watch playback demo')}">
 ${watches.map(watch).join('')}</div>
 ${devicePages(watches)}`],
 ['car',t('차량 블루투스','Car Bluetooth'),t('차 안에서 이어 듣는 대화','Take the conversation on the road'),
 t('출발 전에 휴대폰을 차량 블루투스에 연결하고 오디오 입력을 블루투스로 선택하세요. 앱에서 듣기만 모드를 시작하면 차량 스피커로 들을 수 있어요.','Before setting off, pair your phone and select Bluetooth audio in your car. Start Listen Only in the app to hear the conversation through the car speakers.'),
 remote('dashboard',t('블루투스 오디오 재생 예시','Bluetooth audio playback illustration'))],
 ['quiz',t('퀴즈','Quiz'),t('듣던 문장을 내 힘으로','Find the words yourself'),
 t('보기에서 정답을 고르거나 직접 입력해 보세요. 말하기 퀴즈는 앱에서 목소리로 답할 수 있어요.','Choose an answer or type it yourself. In the app, try a speaking quiz and answer aloud.'),
 `<div class="recall"><small>${t('포장 주문을 하려면?','Order a latte for takeout')}</small><strong lang="en">Could I get a latte <em>___</em>?</strong>
 <div class="quiz-options" lang="en"><button type="button">to go</button><button type="button">for here</button></div>
 <p aria-live="polite" data-yes="${t('정답이에요. 포장 주문에는 ‘to go’를 써요.','Exactly. “To go” means takeout.')}" data-no="${t('포장 주문에 쓰는 표현을 다시 골라 보세요.','Try again. Which phrase means takeout?')}"></p></div>`],
 ['room',t('챌린지룸','Challenge rooms'),t('같은 목표로 모이는 곳','One goal, many voices'),
 t('방을 만들거나 초대로 참여하세요. 미션에서 훈련할 내용을 확인하고, 함께 풀 퀴즈와 대화로 서로의 훈련을 이어 가세요.','Create a room or join by invitation. Check the mission, work through a quiz and share how it went in the room conversation.'),
 steps([[t('미션','Mission'),title],[t('퀴즈','Quiz'),t('포장 주문 표현 떠올리기','Recall the phrase for takeout')],[t('대화','Conversation'),t('다른 주문 표현 나누기','Share another way to order')]])],
 ['offline',t('프리미엄 · 앱','Premium · App'),t('신호가 끊겨도, 대화는 계속','Keep going offline'),
 t('인터넷이 연결돼 있을 때 저장 가능한 콘텐츠를 앱에 내려받으세요. 오프라인 보관함에서 열면 데이터 연결 없이 다시 들을 수 있어요.','Download eligible content in the app while connected. Open it from your offline library and listen again without a connection.'),
 `<div class="offline-art"><svg viewBox="0 0 240 156" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" aria-hidden="true"><path d="M24 50Q120 -30 216 50M52 77Q120 20 188 77M80 102Q120 69 160 102"/><path d="M120 105V149M101 131L120 150L139 131"/></svg><strong>${title}</strong>${wave}</div>`],
 ['controls',t('시스템 플레이어 · 앱','System player · App'),t('잠금 화면에서도 한 번에','Control playback at a glance'),
 t('다른 콘텐츠를 둘러볼 때는 미니플레이어로 재생을 조절하세요. Android 알림이나 iPhone 잠금 화면에서도 잠시 멈추고 다시 듣거나, 다음 콘텐츠가 있으면 건너뛸 수 있어요.','Use the mini player while you browse. Pause or resume from Android media controls or the iPhone Lock Screen, and skip ahead when another item is available.'),
 `<div class="now-playing"><small>Naepopquiz</small><strong>${title}</strong>${wave}<div aria-hidden="true" class="transport"><svg width="112" height="36" viewBox="0 0 112 36" fill="currentColor"><rect x="12" y="5" width="8" height="26" rx="3"/><rect x="26" y="5" width="8" height="26" rx="3"/><path d="M72 5l20 13-20 13z"/><rect x="93" y="5" width="6" height="26" rx="3"/></svg></div></div>`],
 ['channel',t('크리에이터','Creators'),t('내가 만든 대화가 누군가의 훈련으로','Give your conversations an audience'),
 t('스튜디오에서 만든 콘텐츠를 채널에 공개하세요. 게시물로 다음 훈련을 소개하고 댓글에서 구독자와 이야기를 이어 가세요.','Publish Studio content on your channel. Introduce the next session in a post and keep the conversation going in comments.'),
 steps([[t('스튜디오','Studio'),t('상황별 대화 만들기','Write a scene')],[t('채널','Channel'),t('리허설팩 공개하기','Publish your rehearsal pack')],[t('구독자','Subscribers'),t('게시물과 댓글로 소통하기','Talk in posts and comments')]])+`<a class="story-link" data-company-action="secondary" href="${locale==='en'?'/en':''}/creators">${t('크리에이터 안내','Creator guide')}</a>${studio}`],
  ['platforms',t('앱과 웹','App and web'),t('브라우저에서 발견하고, 앱에서 소리 내어','Explore online. Speak in the app.'),
 t('브라우저에서는 홈피드를 둘러보고 콘텐츠를 들어 보세요. 직접 목소리로 답하는 퀴즈와 오프라인 재생은 앱에서 이용할 수 있어요.','Browse the feed and listen in your browser. Switch to the app for spoken quizzes and offline playback.'),
 steps([[t('웹','Web'),t('홈피드 · 듣기 · 스튜디오','Feed · Listening · Studio')],[t('Android와 iPhone','Android and iPhone'),t('쉐도잉 · 말하기 퀴즈 · 시스템 플레이어','Shadowing · Spoken quizzes · System player')],[t('프리미엄 앱','Premium in the app'),t('지원 콘텐츠 오프라인 저장','Offline downloads for eligible content')]])+languageList(locale).replace('class="language-open" hidden','class="language-open"')]
 ];
 return chapters.map(([id,label,title,body,scene])=>`<section class="product-chapter" id="product-${id}" data-company-card aria-labelledby="chapter-${id}">
 <div class="chapter-copy"><p>${label}</p><${id==='devices'?'h1':'h2'} id="chapter-${id}" data-company-component="section-title">${title}</${id==='devices'?'h1':'h2'}><p data-company-component="body">${body}</p></div>
 <div class="chapter-scene">${scene}</div></section>`).join('');
}
