import {overview} from './company-overview.mjs';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const copy = {
 ko: {
  title: '크리에이터를 위한 내팝퀴즈',
  description: '영상 대본이나 강의 자료로 말하기 연습을 만들어 구독자와 공유하세요. 챌린지로 함께 연습하고, 채널 공지로 다음 강좌를 소개할 수 있습니다.',
  hero: '영상 속 한마디, 이제 구독자가 말할 차례입니다.',
  intro: '여행 영어 영상에서 커피 주문법을 알려 주셨나요? 설명란에 연습 링크를 하나 더해 보세요. 구독자는 내팝퀴즈 앱이나 웹에서 그 장면의 대사를 듣고 따라 말한 뒤, 퀴즈로 표현을 떠올려 볼 수 있습니다. 댓글로 받은 질문을 다음 연습에 담고, 채널 공지로 새 수업을 소개하세요.',
  start: '스튜디오에서 첫 연습 만들기',
  toc: '크리에이터 안내',
  sections: ['내 영상으로 말하기 연습 만들기','구독자와 챌린지 열기','다음 강좌 알리기','크리에이터 수익 배분','댓글과 게시글로 소통하기','첫 콘텐츠 공유하기','자주 묻는 질문','협업 문의','채널 소유권 이전'],
  cards: [
   ['다시 촬영할 필요 없이','이미 만든 대본에서 손님과 직원이 주고받는 대사 몇 줄을 골라 보세요. 스튜디오에서 역할별로 대사를 직접 입력해 짧은 대화 연습을 만들 수 있습니다.'],
   ['내가 고른 표현 그대로','“우유를 귀리 우유로 바꿔 주실 수 있나요?”처럼 꼭 알려 주고 싶은 문장을 직접 쓰세요. 뜻이 비어 있다면 AI로 채우고, 공개 전에 내 수업에 맞게 다듬을 수 있습니다.'],
   ['영상은 그대로, 연습은 링크로','공개한 콘텐츠의 링크를 유튜브 설명란이나 고정 댓글에 붙이세요. 예전 영상에 찾아온 구독자도 같은 장면을 연습할 수 있습니다.']
  ],
  challengeLead: '한 편의 영상으로 일주일 동안 구독자와 함께할 주제를 만들어 보세요. 챌린지룸에 연습 콘텐츠를 연결하고 참여자에게 미션을 내면 됩니다.',
  challengeCards: [
   ['월요일에는 따라 말하기','카페에서 주문하는 대화를 듣고 따라 말하는 쉐도잉 미션을 내세요.'],
   ['금요일에는 퀴즈 풀기','주문을 바꿀 때 쓰는 표현을 퀴즈 과제로 내고 마감일을 정하세요.'],
   ['다음 영상의 소재 찾기','참여자의 진행 상황을 살펴보고 챌린지룸에 올라온 질문을 모아 다음 영상에서 답해 보세요.']
  ],
  marketingLead: '가르치는 방식을 먼저 경험한 구독자에게 다음 수업을 소개하세요. 채널 대표 공지에 강좌 소개와 신청 페이지로 이어지는 버튼을 넣을 수 있습니다.',
  marketingDetail: '모집이 끝나면 대표 공지를 교체하거나 내리세요. 예전에 공개한 연습 콘텐츠에 표시되는 공지도 함께 바뀝니다.',
  example: '“카페 주문을 연습해 보셨나요? 토요일 라이브 수업에서는 주문이 잘못 나왔을 때 어떻게 말할지 함께 연습합니다.”',
  revenue: [
   ['구독자가 직접 말한 시간이 중요합니다','수익화 승인을 받은 채널은 프리미엄 구독 수익을 나눠 받을 수 있습니다. 유료 회원의 전체 유효 쉐도잉 시간 중 내 콘텐츠로 연습한 시간의 비중이 배분 기준입니다. 무료 프로모션 기간의 연습은 제외됩니다.'],
   ['신청부터 정산 확인까지','스튜디오에서 수익화 신청 조건과 약관을 확인하세요. 실제 배분할 금액은 정산이 확정된 프리미엄 구독 수익에서 비용과 준비금을 뺀 뒤 정해집니다. 확정된 내역은 스튜디오에서 확인할 수 있습니다.']
  ],
  manageCards: [
   ['질문이 나온 자리에서 답하기','“귀리 우유 대신 두유는 어떻게 주문하나요?” 연습 콘텐츠에 이런 댓글이 달리면 답글로 예문을 남겨 보세요. 같은 표현이 궁금한 다른 구독자도 대화를 읽고 연습할 수 있습니다.'],
   ['구독자와 다음 편 기획하기','채널 게시글에 “다음엔 어떤 상황에서 영어를 써 보고 싶나요?”라고 물어보세요. 댓글에 나온 장면을 골라 다음 대화 연습으로 만들고, 새 글로 소개해 보세요.'],
   ['대화에 참여할 사람 정하기','콘텐츠마다 댓글을 모두에게 열거나 구독자만 작성하도록 설정할 수 있습니다.'],
   ['한눈에 알아보는 내 채널','영상에서 쓰는 이름과 사진으로 채널을 꾸미고, 소개에 어떤 상황을 함께 연습할지 적어 보세요. 홈페이지와 소셜 미디어 링크도 연결할 수 있습니다.'],
   ['한 편에서 시리즈로','카페 주문 다음에는 식당 예약, 호텔 체크인까지 이어 보세요. 내팝퀴즈에서 채널을 구독한 사람은 구독 피드에서 새로 공개한 연습을 찾을 수 있습니다.']
  ],
  transfer: '강사가 바뀌어도 수강생이 채널을 다시 구독할 필요가 없습니다. 소유권 이전이 가능한 내팝퀴즈 채널에서는 새 담당자가 기존 콘텐츠와 게시글, 댓글, 구독자를 그대로 이어받아 운영할 수 있습니다.',
  boundary: '개인 로그인 정보를 공유할 필요가 없습니다. 개인 훈련 기록과 결제 내역, 챌린지룸 권한은 이전되지 않습니다.',
  steps: [['원고 고르기','직접 만든 영상이나 사용 권한이 있는 교재에서 짧은 대화 하나를 고르세요.'],['스튜디오에서 만들기','콘텐츠 종류 메뉴에서 직접 작성을 선택하고 대사를 입력하세요. 표현과 뜻을 확인한 뒤 채널에 공개하세요.'],['구독자 초대하기','공유 링크와 함께 이렇게 적어 보세요. “이번엔 여러분이 손님이에요. 링크에서 원하는 음료를 직접 주문해 보세요.”']],
  faqs: [['유튜브 채널을 옮겨야 하나요?','기존 채널은 그대로 운영하세요. 영상 설명란이나 소셜 미디어에 내팝퀴즈 연습 링크를 공유하면 됩니다.'],['영상 주소만 있으면 되나요?','영상에서 사용할 대본이나 표현을 준비해 주세요. 스튜디오에 직접 입력하거나 지원하는 문서를 첨부할 수 있습니다.'],['콘텐츠를 만들 때 비용이 드나요?','AI로 콘텐츠를 만들거나 보완하면 이용량이 차감될 수 있습니다. 실행 전에 스튜디오에서 사용량을 확인하세요.']],
  contactLead: '구독자와 함께할 챌린지나 강좌를 기획하고 계신가요? 채널 링크와 함께 어떤 장면을 연습하고 싶은지 알려 주세요.',
  contact: '크리에이터 협업 문의하기'
 },
 en: {
  title: 'Naepopquiz for creators',
  description: 'Turn your scripts and lessons into speaking practice. Share a link, host a challenge and introduce your next class.',
  hero: 'Give your viewers a turn to speak.',
  intro: 'Just taught your audience how to order coffee in English? Add a practice link to the video description. Viewers can hear the dialogue, say the lines and try a quiz in the Naepopquiz app or on the web. Turn questions in the comments into your next practice session and invite viewers to class with a channel announcement.',
  start: 'Create your first practice session',
  toc: 'For creators',
  sections: ['Turn a video into practice','Host a challenge','Promote your next class','Creator revenue sharing','Talk with subscribers','Share your first session','Common questions','Partner with us','Channel ownership transfer'],
  cards: [
   ['Skip the reshoot','Take a few lines between a customer and a barista from your script. Enter each speaker’s lines in Studio to build a short conversation.'],
   ['Keep your own wording','Pick the line you want viewers to remember, like “Could I get that with oat milk?” Use AI to fill in missing meanings, then review and edit them before publishing.'],
   ['Give older videos a second life','Add the link to your published practice session to a video description or pinned comment. Anyone discovering the video later can practice the same scene.']
  ],
  challengeLead: 'Make one video the starting point for a week of practice. Link the material to a challenge room and invite your audience to take part.',
  challengeCards: [
   ['Monday: speak along','Set a shadowing mission so participants can listen to the café conversation and repeat the lines.'],
   ['Friday: try a quiz','Create a quiz assignment about changing an order and set a deadline.'],
   ['Find your next video topic','Check participant progress and answer questions from the challenge room in your next video.']
  ],
  marketingLead: 'Let viewers try your teaching style before inviting them to your next class. Feature an announcement on your channel with a button that links to your sign-up page.',
  marketingDetail: 'When registration closes, replace or remove the announcement. The change also applies wherever that announcement appears on older practice material.',
  example: '“Got your coffee order down? Join Saturday’s live class to practice what to say when the barista gets it wrong.”',
  revenue: [
   ['Speaking time counts','Approved channels can earn a share of Premium subscription revenue. Your share depends on the portion of eligible shadowing time that paying members spend on your content. Practice during free promotional access is excluded.'],
   ['From application to statement','Check eligibility and terms in Studio before applying. The amount available for distribution comes from settled Premium subscription revenue after costs and reserves. Find your finalized statements in Studio.']
  ],
  manageCards: [
   ['Answer questions right where they come up','“How do I ask for soy milk instead?” Reply with an example under the practice session. Other subscribers can read the exchange and try the new phrase too.'],
   ['Plan your next episode together','Ask in a channel post, “Where would you like to use English next?” Pick a scene from the comments, turn it into a dialogue and share it in a follow-up post.'],
   ['Choose who can join in','Open comments to everyone or limit commenting to subscribers for each piece of content.'],
   ['Make your channel recognizable','Use the name and photo your viewers know. Describe the situations they can practice with you and link to your website and social profiles.'],
   ['Turn a lesson into a series','Follow a café order with a restaurant reservation and hotel check-in. People who subscribe to your Naepopquiz channel can find new sessions in their subscriptions feed.']
  ],
  transfer: 'When a new instructor takes over, subscribers can stay on the same channel. On eligible Naepopquiz channels, transferring ownership keeps your content, posts, comments and subscribers together.',
  boundary: 'You can hand over the channel without sharing your login. Personal practice history, billing records and challenge room permissions stay with the original account.',
  steps: [['Pick a scene','Choose a short conversation from your own video or materials you have permission to use.'],['Create it in Studio','Choose Write directly in the content type menu. Enter the lines, review the wording and meanings, then publish to your channel.'],['Invite your viewers','Share the link with an invitation like “You’re the customer this time. Follow the link and order your favorite drink.”']],
  faqs: [['Do I need to move my YouTube channel?','Keep your existing channel. Share a Naepopquiz practice link in your video description or social posts.'],['Can I use a video URL alone?','Bring the script or expressions you want to teach. Enter them in Studio or attach a supported document.'],['Does creating content cost anything?','Creating or completing material with AI may use your allowance. Check usage in Studio before you start.']],
  contactLead: 'Planning a challenge or course for your community? Send us your channel link and tell us what you want your audience to practice.',
  contact: 'Discuss a partnership'
 }
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const features=rows=>`<dl class="creator-features">${rows.map(([title,body])=>`<div><dt>${title}</dt><dd>${body}</dd></div>`).join('')}</dl>`;
const sectionOrder=[0,4,1,2,3,8,5,6,7];
const sectionIds=['content','challenges','announcements','business-model','management','how-it-works','faq','contact','ownership'];
for(const locale of ['ko','en']){
 const t=copy[locale],prefix=locale==='en'?'../':'';
 const base=await readFile(path.join(root,locale==='en'?'en/index.html':'index.html'),'utf8');
 let header=base.match(/  <header class="site-header"[\s\S]*?<\/header>/)[0];
 header=header.replaceAll(' class="is-current"','').replace(/(<a)( href="[^"]*#naepopquiz-app")/,'$1 class="is-current"$2');
 header=header.replace(/href="[^"]*#naepopquiz-app"/,`href="${locale==='ko'?'/#naepopquiz-app':'/en#naepopquiz-app'}"`);
 header=header.replace(/(class="lang-link" href=")[^"]+/,`$1${locale==='ko'?'/en/creators':'/creators'}`);
 const footer=base.match(/  <footer class="site-footer">[\s\S]*?<\/footer>/)[0];
 const html=`<!DOCTYPE html>
<html lang="${locale}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title}</title><meta name="description" content="${esc(t.description)}">
<meta name="robots" content="noindex,nofollow"><meta property="og:type" content="website"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.description)}">
<link rel="alternate" hreflang="ko" href="https://netmelonai.com/creators"><link rel="alternate" hreflang="en" href="https://netmelonai.com/en/creators">
<link rel="stylesheet" href="${prefix}styles/creators.css"><script src="/scripts/theme.js"></script>
</head><body>
${header}
<main class="creator-page shell" id="main-content">
<nav class="creator-breadcrumb" aria-label="${locale==='ko'?'현재 위치':'Breadcrumb'}"><ol><li><a href="${locale==='ko'?'/#naepopquiz-app':'/en#naepopquiz-app'}">${locale==='ko'?'제품소개':'Products'}</a></li><li>${locale==='ko'?'내팝퀴즈':'Naepopquiz'}</li><li aria-current="page">${locale==='ko'?'크리에이터 안내':'For creators'}</li></ol></nav>
<div class="creator-layout">
<aside class="creator-contents"><nav aria-label="${t.toc}"><p>${t.toc}</p><ul>${sectionOrder.map(i=>`<li><a href="#${sectionIds[i]}">${t.sections[i]}</a></li>`).join('')}</ul></nav></aside>
<article class="creator-document">
<section class="creator-section"><h1>${t.hero}</h1><p>${t.intro}</p><p><a class="creator-button primary" href="https://naepopquiz.com/studio">${t.start}</a></p></section>
<section class="creator-section" id="content"><h2>${t.sections[0]}</h2>
${features(t.cards)}</section>
<section class="creator-section" id="management"><h2>${t.sections[4]}</h2>${features(t.manageCards)}</section>
<section class="creator-section" id="challenges"><h2>${t.sections[1]}</h2><p>${t.challengeLead}</p>${features(t.challengeCards)}</section>
<section class="creator-section" id="announcements"><h2>${t.sections[2]}</h2><p>${t.marketingLead}</p><p>${t.marketingDetail}</p><p class="creator-example">${t.example}</p></section>
<section class="creator-section" id="business-model"><h2>${t.sections[3]}</h2>${features(t.revenue)}</section>
<section class="creator-section" id="ownership"><h2>${t.sections[8]}</h2><p>${t.transfer}</p><p>${t.boundary}</p></section>
<section class="creator-section" id="how-it-works"><h2>${t.sections[5]}</h2><ol class="creator-steps">${t.steps.map(([h,p])=>`<li><strong>${h}</strong><p>${p}</p></li>`).join('')}</ol><p><a class="creator-button primary" href="https://naepopquiz.com/studio">${t.start}</a></p></section>
<section class="creator-section" id="faq"><h2>${t.sections[6]}</h2>${t.faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
<section class="creator-section" id="contact"><h2>${t.sections[7]}</h2><p>${t.contactLead}</p><p><a class="creator-button" href="mailto:creator@netmelonai.com?subject=Creator%20partnership">${t.contact}</a></p></section>
</article>
</div>
</main>
${footer}
<script src="${prefix}scripts/site-shell.js" defer></script>
</body></html>
`;
 const target=locale==='en'?'en/creators.html':'creators.html';
 const identity=JSON.parse(await readFile(path.join(root,'data/company-source.'+locale+'.json'),'utf8')).identity;
 await writeFile(path.join(root,target),overview(target,html,identity));
}
// Keep this product-specific guide out of company-level navigation.
// Existing English snapshots get the same links without republishing CMS text.
for(const file of ['index.template.html','index.html','en/index.html']){
 let source=await readFile(path.join(root,file),'utf8');
 const en=file.startsWith('en/'),href=en?'/en/creators':'/creators',label=en?'For Naepopquiz creators':'크리에이터 활용 안내';
 for(const id of ['naepopquiz-app','naepopquiz-studio']){
  const article=new RegExp(`(<article[^>]*id="${id}"[^>]*>)([\\s\\S]*?)(<\\/article>)`);
  source=source.replace(article,(_,open,body,close)=>{
   if(body.includes('creator-guide-link'))return open+body+close;
   return open+body.replace(/(<a[^>]*class="story-link[^"]*"[^>]*>[\s\S]*?<\/a>)/,`$1\n          <a class="story-link creator-guide-link" href="${href}">${label}</a>`)+close;
  });
 }
 await writeFile(path.join(root,file),source);
}
console.log('Generated creator guides under product navigation and linked both product sections.');
