import {overview} from './company-overview.mjs';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const copy={
ko:{
 title:'크리에이터 | 네트멜론',
 description:'영상 원고와 강의 자료로 말하기 훈련 콘텐츠를 만들고, 채널 공지와 링크로 새 강좌와 행사를 알리세요.',
 start:'스튜디오에서 시작하기',
 cards:[
  ['원고로 콘텐츠 만들기','직접 만든 영상 대본이나 교재에서 구독자에게 소개할 표현을 골라 스튜디오에 입력하세요. 문서를 첨부하거나 공식 엑셀 양식으로 여러 표현을 한 번에 가져올 수 있습니다.'],
  ['뜻과 해설 확인하기','한국어·일본어 등으로 제공되는 뜻과 해설을 확인하고, 구독자가 사용할 언어에 맞게 콘텐츠를 준비하세요.'],
  ['내 채널에 공개하기','구독자가 문장을 듣고 따라 말하거나 퀴즈로 표현을 떠올릴 수 있도록 콘텐츠를 공개하세요. 영상 설명란이나 SNS 게시물에 훈련 링크를 공유하면 됩니다.']
 ],
 challengeLead:'이번 영상에 나온 표현으로 구독자 챌린지를 열어 보세요. 챌린지룸에 훈련 콘텐츠를 연결하고 목표와 일정을 정할 수 있습니다.',
 challengeCards:[['미션과 과제','쉐도잉 미션과 퀴즈 과제를 만들고 마감일과 결과 공개 범위를 정하세요.'],['참여와 운영','가입 방식과 멤버를 관리하고, 공지에 훈련 팁과 함께 말할 시간을 올리세요.'],['훈련 현황','방장 화면에서 참여자의 쉐도잉과 퀴즈 진행 상황을 확인하세요.']],
 marketingLead:'채널 대표 공지에 새 강좌, 신간, 설명회 소식을 올리세요. 공지 한 건을 바꾸면 예전에 공개한 훈련 콘텐츠에도 최신 소식이 표시됩니다.',
 marketingDetail:'채널에 홈페이지와 SNS 링크를 등록하고, 공지 버튼은 강좌 신청이나 행사 예약 페이지로 연결하세요. 공지 기간을 정하거나 언제든 노출을 중단할 수 있습니다.',
 manageCards:[['채널 소개','이름, 핸들, 사진과 소개를 정리해 구독자가 어떤 콘텐츠를 만날 수 있는지 알려 주세요.'],['구독자에게 새 콘텐츠 알리기','새로 공개한 콘텐츠는 구독 피드에 표시됩니다. 알림을 켠 구독자는 새 콘텐츠 알림도 받습니다.'],['소유권 이전','운영자가 바뀌면 내팝퀴즈 채널의 소유권을 새 담당자에게 이전할 수 있습니다.']],
 transferNote:'소유권 이전은 NPQ 채널에 적용됩니다. 수신자 동의·재인증·7일 대기 등 이전 절차를 따릅니다. 구매자 매칭·매매대금 결제·에스크로를 제공하는 거래소는 아닙니다.',stepsLabel:'지금의 채널에서 시작하세요',stepsTitle:'기존 콘텐츠 한 편이면<br>첫 훈련을 준비할 수 있습니다.',steps:[['자료 등록','권리를 가진 기존 원고·교재·자료를 Studio에 등록합니다.'],['공개 전 확인','표현과 뜻을 확인하고 채널에 공개합니다.'],['링크 공유','운영 중인 YouTube·SNS에 훈련 링크를 공유합니다.'],['운영·홍보','챌린지와 과제를 운영하고 최신 공지로 다음 활동을 안내합니다.']],faqTitle:'시작하기 전에',faqs:[['YouTube 채널을 옮겨야 하나요?','아니요. 기존 YouTube·SNS를 그대로 운영하면서 내팝퀴즈 훈련 링크를 공유합니다. NPQ의 채널 관리는 훈련 콘텐츠와 공지를 정리하는 기능입니다.'],['동영상 URL만 넣으면 되나요?','아니요. 영상에 사용한 대본을 붙여 넣거나 지원 문서 또는 공식 엑셀 양식으로 등록하세요.'],['모든 언어와 콘텐츠에서 같은 기능을 이용하나요?','지원 언어와 자료의 준비 상태, 콘텐츠 유형에 따라 제공 범위가 다릅니다. 실제 화면에서 언어·훈련 기능과 공개 범위를 확인하세요.'],['조회수나 매출이 보장되나요?','아니요. 공지와 링크로 강좌나 행사를 알릴 수 있지만, 링크 클릭이 구매나 참가를 의미하지는 않습니다.']],endTitle:'다음 영상을 새로 만들기 전에,<br>기존 콘텐츠의 다음 경험을 만드세요.',endLead:'Studio에서 자료를 등록하고, 내 구독자에게 훈련 링크를 공유해보세요.',contact:'크리에이터 협업 문의',fine:'기능에 따라 이용 조건이 다르며 콘텐츠 제작 시 사용량이 차감될 수 있습니다. 본인이 권리를 가진 자료를 사용하세요.'},
en:{title:'For creators | Netmelon',description:'Turn your teaching materials into multilingual explanations, shadowing, quizzes and challenges for your subscribers.',eyebrow:'FOR LANGUAGE CREATORS',hero:'You made the lesson.<br>Let your subscribers practice it.',lead:'Give your subscribers a way to understand, speak and test the expressions you teach. Add existing materials in Studio and share a training link through your current YouTube channel or social accounts.',start:'Open Studio',flow:'See how it works',benefit:'MORE FROM THE CONTENT YOU ALREADY HAVE',benefitTitle:'Give your subscribers a next step<br>after watching.',cards:[['Existing materials','Use scripts, teaching documents and expression lists as training content. Text, supported document attachments and official Excel import are available.'],['Multilingual explanations','Check the meanings and notes for your audience before publishing.'],['Shadowing and quizzes','Connect your content to listening and speaking practice through shadowing, and quizzes that let subscribers check their understanding.']],challengeLabel:'LEARN TOGETHER',challengeTitle:'Build a subscriber challenge<br>around your lesson.',challengeLead:'Connect content to a challenge room, set shadowing missions and quiz assignments, organize goals and study schedules, and review participants’ training progress.',challengeCards:[['Missions and assignments','Set shadowing missions, quiz assignments, due dates and result release policies.'],['Participation and management','Manage admission and members. Use announcements, questions, speaking tips and group sessions.'],['Training progress','Review shadowing and quiz activity and progress from the room owner’s view.']],marketingLabel:'KEEP YOUR BACK CATALOG WORKING',marketingTitle:'Old training content.<br>Your latest announcement.',marketingLead:'Update your channel’s featured announcement once and your older public training content reads the same latest announcement. Promote a new course, book, resource, information session or meetup without editing each item.',marketingDetail:'Link channel resources and the announcement button to your HTTPS destination. Set the announcement’s display period or remove it whenever needed.',example:'ILLUSTRATIVE EXAMPLE',notice:'This month’s online information session',noticeBody:'Introduce your next course and invite questions.',noticeButton:'View session details',oldOne:'Conversation material published last year',oldTwo:'Expression practice published last month',synced:'Latest announcement linked',exampleNote:'Illustration of the feature, not an actual event or performance report.',manageLabel:'MANAGEMENT AND CONTINUITY',manageTitle:'As your content grows,<br>keep control of what comes next.',manageCards:[['Brand and content','Manage the NPQ channel’s name, handle, photo, introduction, external links and training content.'],['Stay connected','Channel subscriptions, subscribed-content feeds and new-content notifications help subscribers discover new training content. Notifications respect user preferences.'],['Transfer ownership','Transfer a developed NPQ channel to another operator for succession or handover following a privately arranged sale.']],transferNote:'Transfers apply to the NPQ channel and follow recipient consent, reauthentication and a seven-day waiting period. This is not a marketplace offering buyer matching, sale payments or escrow.',stepsLabel:'START WITH YOUR EXISTING SUBSCRIBERS',stepsTitle:'One existing lesson.<br>A new way to learn it.',steps:[['Add materials','Add existing scripts, teaching documents or resources you have the rights to use.'],['Review and publish','Review and publish content for shadowing and quiz practice.'],['Share a link','Share the training link through your current YouTube channel or social accounts.'],['Run and promote','Run challenges and assignments, and use announcements to share what comes next.']],faqTitle:'Before you start',faqs:[['Do I need to move my YouTube channel?','No. Keep your existing YouTube channel and social accounts and share NPQ training links. NPQ channel management organizes your training materials and announcements.'],['Can I just paste a video URL?','The inputs described here are existing scripts, teaching materials, text, supported documents and official Excel templates. This page does not promise automatic ingestion or conversion of an entire video from its URL.'],['Are all features available in every language?','Availability depends on the meaning language, prepared materials and content type. Check the actual language, training options and publication scope in the product.'],['Are views or sales guaranteed?','NPQ provides speaking training and external promotional links. It does not guarantee more video views, sales or event registrations, or treat a click as a purchase or completed training.']],endTitle:'Before making your next lesson,<br>give this one a next step.',endLead:'Add existing materials in Studio and share a training link with your subscribers.',contact:'Discuss a creator partnership',fine:'Eligibility varies by feature. Creating content may count toward your usage allowance. Use materials you have the rights to use.'}
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const features=rows=>`<dl class="creator-features">${rows.map(([title,body])=>`<div><dt>${title}</dt><dd>${body}</dd></div>`).join('')}</dl>`;
const businessModel={
 ko:{
  diagram:'프리미엄 수익을 플랫폼 개선과 크리에이터 보상에 사용해 더 좋은 훈련 콘텐츠와 서비스를 만드는 과정',
  zoom:'비즈니스 모델 이미지 크게 보기',
  lead:'공개한 훈련 콘텐츠로 내 강좌를 알리고, 채널 수익화를 신청해 프리미엄 구독 수익을 나눠 받을 수 있습니다.',
  rows:[
   ['무료 훈련과 프리미엄 구독','누구나 공개 콘텐츠를 듣고 따라 말할 수 있습니다. 프리미엄 회원은 고급 음성, 잠금화면 재생, 오프라인 저장 등을 이용할 수 있습니다.'],
   ['추가 크레딧 구매','스튜디오에서 콘텐츠를 만들거나 훈련 에이전트와 계획을 세울 때 같은 제공량을 사용합니다. 유료 구독 중에는 크레딧을 추가로 구매해 계속 이용할 수 있습니다.'],
   ['크리에이터 수익 배분','정산이 확정된 프리미엄 구독 수익에서 비용과 준비금을 제외하고 배분액을 정합니다. 수익화 승인을 받은 채널의 몫은 유료 회원의 전체 유효 쉐도잉 시간 중 해당 콘텐츠가 차지하는 비중에 따라 달라집니다. 프로모션 이용 기간은 제외됩니다.']
  ]
 },
 en:{
  diagram:'Premium revenue funds platform improvements and creator rewards, supporting better training content and services.',
  zoom:'View the full-size business model diagram',
  lead:'Use your public training content to promote your courses and apply to share in Premium subscription revenue.',
  rows:[
   ['Free training and Premium subscriptions','Anyone can listen to public content and speak along. Premium adds advanced voices, lock screen playback and offline saves.'],
   ['Extra credits','Creating content in Studio and planning sessions with the training agent draw on the same allowance. Paid subscribers can buy extra credits to keep going.'],
   ['Creator revenue sharing','Costs and reserves are deducted from settled Premium subscription revenue before distribution. Each approved channel’s share depends on the proportion of eligible shadowing time that paying members spend on its content. Promotional access periods are excluded.']
  ]
 }
};
const documentation={
 ko:{title:'내 콘텐츠로 말하기 훈련 채널을 만드세요.',intro:'영상과 강의에 나온 표현을 말하기 훈련으로 만들고, 챌린지로 구독자의 참여를 이끌어 보세요. 채널 공지에서는 다음 강좌와 행사도 알릴 수 있습니다.',toc:'이 문서의 내용',sections:['훈련 콘텐츠 제작과 공유','챌린지와 과제 운영','강좌와 행사 홍보','내팝퀴즈 비즈니스 모델','채널 관리와 소유권 이전','시작하기','자주 묻는 질문','스튜디오 및 문의'],example:'예를 들어 새 강좌의 설명회를 안내하려면 대표 공지에 제목·안내 내용·신청 페이지를 설정합니다. 지난해 등록한 회화 자료와 지난달 등록한 표현 훈련에서도 같은 최신 공지를 조회합니다.',contact:'자료 등록은 Studio에서 시작할 수 있습니다. 채널 수익화 프로그램의 참여 가능 여부와 조건은 아래 크리에이터 협업 이메일로 문의하세요.'},
 en:{title:'Build a channel where your audience speaks along.',intro:'Turn scripts and lessons into speaking sessions, invite subscribers to challenges, and promote new courses and events through channel announcements.',toc:'On this page',sections:['Create and share training content','Challenges and assignments','Promote courses and events','How Naepopquiz earns and shares revenue','Channel management and ownership','Get started','Frequently asked questions','Studio and contact'],example:'For example, set an announcement title, details and registration link for a new course information session. Conversation materials published last year and expression practice published last month read the same latest announcement.',contact:'Open Studio to add teaching materials. Use the partnership email below to ask about channel monetization availability and eligibility.'}
};
const sectionIds=['content','challenges','announcements','business-model','management','how-it-works','faq','contact'];
for(const locale of ['ko','en']){
 const t=copy[locale],d=documentation[locale],prefix=locale==='en'?'../':'';
 const base=await readFile(path.join(root,locale==='en'?'en/index.html':'index.html'),'utf8');
 let header=base.match(/  <header class="site-header"[\s\S]*?<\/header>/)[0];
 header=header.replaceAll(' class="is-current"','').replace(/(<a)( href="[^"]*#naepopquiz-app")/,'$1 class="is-current"$2');
 header=header.replace(/href="[^"]*#naepopquiz-app"/,`href="${locale==='ko'?'/#naepopquiz-app':'/en#naepopquiz-app'}"`);
 header=header.replace(/(class="lang-link" href=")[^"]+/,`$1${locale==='ko'?'/en/creators':'/creators'}`);
 const footer=base.match(/  <footer class="site-footer">[\s\S]*?<\/footer>/)[0];
 const html=`<!DOCTYPE html>
<html lang="${locale}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${locale==='ko'?'네트멜론':'Netmelon'}</title><meta name="description" content="${esc(t.description)}">
<meta name="robots" content="noindex,nofollow"><meta property="og:type" content="website"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.description)}">
<link rel="alternate" hreflang="ko" href="https://netmelonai.com/creators"><link rel="alternate" hreflang="en" href="https://netmelonai.com/en/creators">
<link rel="stylesheet" href="${prefix}styles/creators.css"><script src="/scripts/theme.js"></script>
</head><body>
${header}
<main class="creator-page shell" id="main-content">
<nav class="creator-breadcrumb" aria-label="${locale==='ko'?'현재 위치':'Breadcrumb'}"><ol><li><a href="${locale==='ko'?'/#naepopquiz-app':'/en#naepopquiz-app'}">${locale==='ko'?'제품소개':'Products'}</a></li><li>${locale==='ko'?'내팝퀴즈':'Naepopquiz'}</li><li aria-current="page">${locale==='ko'?'크리에이터 안내':'For creators'}</li></ol></nav>
<div class="creator-layout">
<aside class="creator-contents"><nav aria-label="${d.toc}"><p>${d.toc}</p><ul>${d.sections.map((title,i)=>`<li><a href="#${sectionIds[i]}">${title}</a></li>`).join('')}</ul></nav></aside>
<article class="creator-document">
<section class="creator-section"><h1>${d.title}</h1><p>${d.intro}</p><p><a class="creator-button primary" href="https://naepopquiz.com/studio">${t.start}</a></p></section>
<section class="creator-section" id="content"><h2>${d.sections[0]}</h2>
<p>${locale==='ko'?'내팝퀴즈 앱이나 웹 스튜디오에서 영어·한국어·일본어·태국어 중 훈련 언어를 고르세요. 영어 대본이라면 미국식과 영국식 중 발음을 고를 수 있습니다.':'In the app or Web Studio, create content in English, Korean, Japanese or Thai. Choose US or UK pronunciation for English.'}</p>
<p>${locale==='ko'?'구독자는 앱과 웹에서 공유한 콘텐츠를 열고 따라 말할 수 있습니다. 영어로 훈련하면서 한국어로 뜻을 보는 식으로 뜻 언어를 따로 고릅니다. 공개하기 전에 구독자에게 필요한 언어로 문장의 뜻이 표시되는지 확인하세요.':'Subscribers can open a shared link in the app or on the web and shadow each line. They can practice English with Korean notes, for example. Before publishing, check that meanings are available in the language your audience needs.'}</p>${features(t.cards)}</section>
<section class="creator-section" id="challenges"><h2>${d.sections[1]}</h2><p>${t.challengeLead}</p>${features(t.challengeCards)}</section>
<section class="creator-section" id="announcements"><h2>${d.sections[2]}</h2><p>${t.marketingLead}</p><p>${t.marketingDetail}</p><p class="creator-example">${d.example}</p></section>
<section class="creator-section" id="business-model"><h2>${d.sections[3]}</h2><p class="creator-context">${businessModel[locale].lead}</p><a class="creator-model" href="/images/business-model-${locale}.png" aria-label="${businessModel[locale].zoom}"><img src="/images/business-model-${locale}.png" width="2000" height="1125" alt="${businessModel[locale].diagram}"></a>${features(businessModel[locale].rows)}</section>
<section class="creator-section" id="management"><h2>${d.sections[4]}</h2>${features(t.manageCards)}<p>${t.transferNote}</p></section>
<section class="creator-section" id="how-it-works"><h2>${d.sections[5]}</h2><ol class="creator-steps">${t.steps.map(([h,p])=>`<li><strong>${h}</strong><p>${p}</p></li>`).join('')}</ol></section>
<section class="creator-section" id="faq"><h2>${d.sections[6]}</h2>${t.faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
<section class="creator-section" id="contact"><h2>${d.sections[7]}</h2><p>${d.contact}</p><p><a class="creator-button" href="mailto:creator@netmelonai.com?subject=Creator%20partnership">${t.contact}</a></p><p>${t.fine}</p></section>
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
