import {overview} from './company-overview.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const copy = {
  ko: {
    title: '크리에이터를 위한 내팝퀴즈',
    description: '영상 대본과 교재로 말하기 연습을 만들어 새로운 고객을 만나세요. 내 채널에서 교재와 강좌를 소개하고 프리미엄 구독 수익 배분에 참여할 기회를 알아보세요.',
    hero: '내 콘텐츠로 새로운 고객을 만나세요',
    intro: '영상 대본이나 교재 속 대화 한 편으로 시작하세요. 내팝퀴즈에서 말하기 연습을 찾는 사람이 내 수업을 직접 경험하고, 채널을 구독하거나 교재와 강좌를 살펴볼 수 있습니다.',
    opportunity: '수익화 승인을 받은 채널은 유료 회원의 유효 쉐도잉 시간에 따라 프리미엄 구독 수익도 나눠 받을 수 있습니다.',
    start: '스튜디오에서 첫 연습 만들기',
    toc: '크리에이터 안내',
    sections: {
      discovery: {
        label: '새 고객과의 만남',
        heading: '내 수업을 만나는 두 가지 길',
        features: [
          ['검색으로 만나는 새 수강생', '‘영어 면접’을 검색한 사람이 아직 내 이름을 몰라도 내가 만든 모의 면접을 발견할 수 있습니다. 면접관의 질문을 듣고 답해 본 사람에게 내 채널의 다음 수업을 소개하세요.'],
          ['다시 찾아오는 독자와 구독자', '연습 링크를 QR 코드로 만들어 책의 자기소개 예문 옆에 싣거나, 면접 영상의 고정 댓글에 링크를 남겨 보세요. 독자와 구독자가 같은 문장을 앱이나 웹에서 소리 내 연습할 수 있습니다.']
        ]
      },
      content: {
        label: '내 자료 활용하기',
        heading: '이미 만든 자료로 시작하는 말하기 연습',
        features: [
          ['유튜브 영상', '반응이 좋았던 영상에서 대사 몇 줄을 골라 역할별로 입력하세요. 다시 촬영할 필요 없이 시청자가 직접 상대역을 맡는 대화 연습을 만들 수 있습니다.'],
          ['출판한 책', '한 단원의 핵심 표현을 골라 듣고 따라 말하는 연습과 퀴즈를 만드세요. 독자는 책을 덮은 뒤에도 그 표현을 떠올리며 말해 볼 수 있습니다.'],
          ['PDF 교재와 워크북', '워크북 한 쪽에서 자주 틀리는 문장만 골라 복습 과제로 공유하세요. 자료 전체를 공개할 필요가 없습니다.'],
          ['직접 만든 앱', '앱의 한 과에 맞는 쉐도잉과 퀴즈를 만들고 연습 링크로 안내하세요. 별도의 음성 재생기나 퀴즈 화면을 개발하지 않고도 새로운 연습을 제공할 수 있습니다.'],
          ['다른 플랫폼의 강의', '내팝퀴즈에서도 공개할 권리가 있는 예문으로 짧은 공개 수업을 만드세요. 기존 강의를 계속 운영하면서 새로운 수강생에게 수업 방식을 보여줄 수 있습니다.']
        ],
        note: '공개하기 전에 스튜디오에서 원문과 뜻을 확인하세요. 직접 입력한 표현에 빠진 뜻은 AI로 보완할 수 있습니다.'
      },
      announcements: {
        label: '교재와 강좌 소개',
        heading: '내 수업을 경험한 사람에게 교재와 강좌를 소개하세요',
        features: [
          ['연습에 맞는 교재 연결', '스튜디오에서 직접 판매하는 상품이나 스토어를 채널에 등록하세요. 단어 세트나 리허설팩에 관련 교재를 연결하면 관심 있는 사람이 외부 판매처로 이동할 수 있습니다. 구매와 결제는 해당 판매처에서 진행됩니다.'],
          ['강좌 모집 소식 알리기', '채널 대표 공지에 강좌 소개와 신청 링크를 넣으세요. 일정을 바꿀 때는 공지 한 곳만 수정하면 예전에 공개한 연습에도 새 소식이 표시됩니다.']
        ],
        example: '“영어 자기소개를 연습하셨나요? 토요일 모의 면접에서는 방금 말한 경력에 대해 면접관이 던질 다음 질문에 답해 봅니다.”'
      },
      'business-model': {
        label: '프리미엄 수익 배분',
        heading: '프리미엄 구독 수익을 어떻게 나누나요?',
        features: [
          ['한 번 만든 수업의 가치', '프리미엄 회원이 늘어나면 이미 공개한 연습도 더 많은 사람에게 쓰일 기회가 생깁니다. 수익화 승인 후에는 교재를 사지 않은 유료 회원이 내 콘텐츠로 연습한 시간도 배분에 반영될 수 있습니다.'],
          ['내 채널의 배분 기준', '유료 회원의 전체 유효 쉐도잉 시간 중 내 콘텐츠가 차지하는 비중으로 배분합니다. 무료 프로모션 기간의 연습은 제외됩니다.'],
          ['신청과 정산', '스튜디오에서 조건과 약관을 확인한 뒤 수익화를 신청하세요. 확정된 프리미엄 구독 수익에서 비용과 준비금을 뺀 금액을 나누며, 기간별 정산 내역은 스튜디오에서 확인할 수 있습니다.']
        ]
      },
      management: {
        label: '구독자와의 소통',
        heading: '댓글 하나를 다음 수업으로 이어 보세요',
        features: [
          ['내 이름으로 채널 운영', '책과 영상에서 쓰던 이름과 사진으로 채널을 꾸미고 홈페이지와 소셜 미디어를 연결하세요. 구독자는 구독 피드에서 새로 공개한 연습을 찾을 수 있습니다.'],
          ['연습마다 댓글과 답글', '“이직 사유는 어떻게 말하나요?”라는 질문에 답글로 예문을 남겨 보세요. 콘텐츠마다 댓글을 모두에게 열거나 구독자만 쓰도록 설정할 수 있습니다.'],
          ['게시글로 다음 주제 찾기', '다음 면접에서 가장 걱정되는 질문을 구독자에게 물어보세요. 자주 나오는 질문으로 후속 연습을 만들고 채널 게시글로 알려 주세요.']
        ]
      },
      challenges: {
        label: '챌린지 운영',
        heading: '면접 전 일주일을 함께 연습하세요',
        intro: '챌린지룸에 공개한 연습을 연결하고 미션과 마감일을 정하세요.',
        features: [
          ['월요일에는 따라 말하기', '지원 동기를 설명하는 대사를 듣고 같은 속도로 따라 말하는 쉐도잉 미션을 내세요.'],
          ['금요일에는 실전 점검', '면접에서 쓸 표현을 퀴즈로 내고 참여자의 진행 상황을 확인하세요. 챌린지룸에 남긴 질문은 다음 수업에서 함께 다룰 수 있습니다.']
        ]
      },
      ownership: {
        label: '채널 소유권 이전',
        heading: '채널 소유권 이전 후에도 구독자는 그대로',
        intro: '출판사나 교육팀의 담당자가 바뀌었나요? 이전이 가능한 내팝퀴즈 채널에서는 새 담당자가 기존 콘텐츠와 게시글, 댓글을 이어받아 운영할 수 있습니다. 구독자도 다시 구독할 필요가 없습니다.',
        note: '개인 로그인 정보를 공유할 필요가 없습니다. 개인 훈련 기록과 결제 내역, 챌린지룸 권한은 이전되지 않습니다.'
      },
      'how-it-works': {
        label: '첫 연습 공개하기',
        heading: '첫 연습은 대화 한 편으로 시작하세요',
        steps: [
          ['한 장면 고르기', '직접 만들었거나 공개할 권리가 있는 자료에서 사람들이 실제로 말해 보고 싶어 할 장면을 고르세요.'],
          ['스튜디오에서 만들기', '콘텐츠 종류 메뉴에서 직접 작성을 선택하고 화자별로 대사를 입력하세요. 완성한 연습을 확인하고 내 채널에 공개하세요.'],
          ['연습 링크 공유하기', '영상 설명란이나 수업 자료에 링크와 함께 짧은 초대장을 남기세요. “이번에는 여러분이 지원자입니다. 첫 질문에 영어로 답해 보세요.”']
        ],
        action: '스튜디오 열기'
      },
      faq: {
        label: '자주 묻는 질문',
        questions: [
          ['기존 채널이나 강의를 옮겨야 하나요?', '기존 채널과 판매처는 그대로 운영하세요. 내팝퀴즈에는 직접 공개할 수 있는 분량만 골라 올리고, 두 곳을 연습 링크로 연결할 수 있습니다.'],
          ['유튜브 주소만 넣으면 연습이 만들어지나요?', '사용할 대본이나 표현을 준비해 주세요. 스튜디오에서 직접 입력하거나 지원하는 문서를 첨부할 수 있습니다.'],
          ['콘텐츠를 만들 때 비용이 드나요?', 'AI로 만들거나 보완하면 이용량이 차감될 수 있습니다. 실행 전에 스튜디오에서 필요한 이용량을 확인하세요.'],
          ['교재 판매와 구독 수익 배분은 어떻게 다른가요?', '교재 판매는 연결한 외부 판매처에서 관리합니다. 내팝퀴즈의 프리미엄 구독 수익 배분은 수익화 승인과 유료 회원의 유효 쉐도잉 시간을 기준으로 합니다.']
        ]
      },
      contact: {
        label: '협업 문의',
        heading: '교재나 강좌에 맞는 연습을 함께 기획해요',
        intro: '책 한 권을 따라가는 연습 시리즈나 구독자 챌린지를 준비하고 계신가요? 운영하는 채널, 책 또는 앱을 소개하고 어떤 연습을 제공하고 싶은지 알려 주세요.',
        action: '크리에이터 협업 문의하기'
      }
    }
  },
  en: {
    title: 'Naepopquiz for creators',
    description: 'Reach new students with speaking practice based on your videos, books or courses. Showcase your products and explore Premium revenue sharing.',
    hero: 'Reach new students with lessons you already have',
    intro: 'Turn a scene from your video script or textbook into speaking practice on Naepopquiz. People looking for speaking practice can try your lesson, subscribe to your channel and explore your books and courses.',
    opportunity: 'Approved channels can also earn a share of Premium subscription revenue based on paying members’ eligible shadowing time.',
    start: 'Create your first practice session',
    toc: 'For creators',
    sections: {
      discovery: {
        label: 'Reach new students',
        heading: 'Two ways people find your lessons',
        features: [
          ['A search brings someone new', 'Someone searching for “job interviews in English” could discover your mock interview before they know your name. After they try answering the interviewer, invite them to your channel for the next question.'],
          ['A link brings readers back', 'Turn the practice link into a QR code beside the self-introduction in your book, or pin it in a comment under your video. Readers and viewers can rehearse those lines in the app or on the web.']
        ]
      },
      content: {
        label: 'Use your own material',
        heading: 'Turn your material into speaking practice',
        features: [
          ['YouTube videos', 'Pick a few lines from a popular video. Enter the dialogue by speaker so viewers can take a role in the scene without another day of filming.'],
          ['Published books', 'Pair a chapter with a listening exercise and a quiz. Readers can close the book, recall the key phrases and say them out loud.'],
          ['PDFs and workbooks', 'Choose a few sentences that students often get wrong and share them as a review exercise. The rest of your workbook can stay private.'],
          ['Your own app', 'Link a lesson in your app to a shadowing exercise or quiz on Naepopquiz. You can offer more ways to practice without building an audio player or quiz interface.'],
          ['Courses on other platforms', 'Create a short sample lesson using examples you have the right to publish here. Let new students try your teaching while you keep your course where it is.']
        ],
        note: 'Before publishing, check the wording and meanings in Studio. You can use AI to fill in missing meanings for expressions you entered yourself.'
      },
      announcements: {
        label: 'Books and courses',
        heading: 'Show students where to go after practice',
        features: [
          ['Pair a lesson with a book', 'Add your own products or store to your channel in Studio. Link a relevant book to a vocabulary set or rehearsal pack so students can visit your store. Orders and payments take place on the external site.'],
          ['Promote your next class', 'Feature a class announcement with a registration link on your channel. Update the announcement once and the new details appear on previously published practice material too.']
        ],
        example: '“Ready to go beyond your introduction? Join our mock interview on Saturday to practice the follow-up questions an interviewer might ask about your work history.”'
      },
      'business-model': {
        label: 'Premium revenue sharing',
        heading: 'How does Premium revenue sharing work?',
        features: [
          ['A lesson can keep earning', 'As Premium membership grows, more people may practice with lessons you’ve already published. Once your channel is approved, a paying member’s practice can count even if they never buy your book.'],
          ['How we calculate your share', 'Your share depends on the proportion of all eligible shadowing time that paying members spend on your content. Practice during free promotional periods is excluded.'],
          ['Applications and statements', 'Review the requirements and terms in Studio before applying. We deduct costs and reserves from settled Premium subscription revenue before distributing it. You can check each period’s statement in Studio.']
        ]
      },
      management: {
        label: 'Talk to subscribers',
        heading: 'Turn a comment into your next lesson',
        features: [
          ['Build a recognizable channel', 'Use the name and photo your readers and viewers know. Link your website and social profiles. Subscribers can find new practice sessions in their subscriptions feed.'],
          ['Reply to comments', 'When someone asks how to explain a job change, reply with an example. Choose whether everyone or only subscribers can comment on each practice session.'],
          ['Ask what to cover next', 'Ask subscribers which interview question worries them most. Build a follow-up exercise around a common answer and share it in a channel post.']
        ]
      },
      challenges: {
        label: 'Run a challenge',
        heading: 'Spend the week preparing for an interview together',
        intro: 'Link your published practice material to a challenge room, set missions and choose a deadline.',
        features: [
          ['Monday’s shadowing mission', 'Ask participants to listen to a candidate explaining why they applied, then shadow the lines at the same pace.'],
          ['Friday’s check-in', 'Set a quiz on interview phrases and check participants’ progress. Bring questions from the challenge room to your next class.']
        ]
      },
      ownership: {
        label: 'Channel ownership transfer',
        heading: 'Channel ownership transfer for teams',
        intro: 'When someone new takes over at your publishing house or teaching team, you can transfer an eligible Naepopquiz channel with its content, posts, comments and subscribers intact. Your audience won’t need to subscribe again.',
        note: 'Your sign-in stays private. Personal training records, payment history and challenge room permissions stay with the original account.'
      },
      'how-it-works': {
        label: 'Publish your first lesson',
        heading: 'Start with one conversation',
        steps: [
          ['Pick a scene', 'Choose a situation your audience wants to rehearse from material you created or have permission to publish.'],
          ['Make it in Studio', 'Choose Write directly in the content type menu, then enter each speaker’s lines. Review the finished exercise and publish it on your channel.'],
          ['Share the practice link', 'Add a short invitation to your video description or class materials. “This time, you’re the candidate. Try answering the first question in English.”']
        ],
        action: 'Open Studio'
      },
      faq: {
        label: 'Common questions',
        questions: [
          ['Do I need to move my existing channel or course?', 'Keep your channel and store where they are. Publish only the excerpts you have permission to share and link to the exercise from your existing material.'],
          ['Can I use a YouTube URL alone?', 'Bring the script or expressions you want to teach. You can type them into Studio or attach a supported document.'],
          ['Does creating content cost anything?', 'Generating or completing content with AI may use your allowance. Check the usage shown in Studio before you start.'],
          ['How do book sales differ from revenue sharing?', 'You manage book sales through your external store. Revenue sharing on Naepopquiz depends on channel approval and paying members’ eligible shadowing time.']
        ]
      },
      contact: {
        label: 'Partnerships',
        heading: 'Plan a practice series for your audience',
        intro: 'Thinking of a companion series for a book or a challenge for your subscribers? Tell us about your channel, book or app and what you want people to practice.',
        action: 'Discuss a partnership'
      }
    }
  }
};
const sectionIds = [
  'discovery', 'content', 'announcements', 'business-model', 'management',
  'challenges', 'ownership', 'how-it-works', 'faq', 'contact',
];
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const studioLink = (studio, label, primary = false) =>
  `<a class="creator-button${primary ? ' primary' : ''}" href="${studio}">${esc(label)}</a>`;

function renderSection(id, section, studio) {
  const parts = [`<h2>${esc(section.heading ?? section.label)}</h2>`];
  if (section.intro) parts.push(`<p>${esc(section.intro)}</p>`);
  if (section.features) {
    const rows = section.features.map(([title, body]) =>
      `<div><dt>${esc(title)}</dt><dd>${esc(body)}</dd></div>`);
    parts.push(`<dl class="creator-features">${rows.join('')}</dl>`);
  }
  if (section.note) parts.push(`<p>${esc(section.note)}</p>`);
  if (section.example) parts.push(`<p class="creator-example">${esc(section.example)}</p>`);
  if (section.steps) {
    const rows = section.steps.map(([title, body]) =>
      `<li><strong>${esc(title)}</strong><p>${esc(body)}</p></li>`);
    parts.push(`<ol class="creator-steps">${rows.join('')}</ol>`);
    parts.push(`<p>${studioLink(studio, section.action)}</p>`);
  }
  if (section.questions) {
    for (const [question, answer] of section.questions) {
      parts.push(`<details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details>`);
    }
  }
  if (id === 'contact') {
    parts.push(`<p><a class="creator-button" href="mailto:creator@netmelonai.com?subject=Creator%20partnership">${esc(section.action)}</a></p>`);
  }
  return `<section class="creator-section" id="${id}">${parts.join('')}</section>`;
}
for(const locale of ['ko','en']){
 const t=copy[locale],prefix=locale==='en'?'../':'';
 const studio = locale === 'en' ? 'https://naepopquiz.com/en/studio' : 'https://naepopquiz.com/studio';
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
<aside class="creator-contents"><nav aria-label="${t.toc}"><p>${t.toc}</p><ul>${sectionIds.map(id => `<li><a href="#${id}">${esc(t.sections[id].label)}</a></li>`).join('')}</ul></nav></aside>
<article class="creator-document">
<section class="creator-section"><h1>${esc(t.hero)}</h1><p>${esc(t.intro)}</p><p>${esc(t.opportunity)}</p><p>${studioLink(studio, t.start, true)}</p></section>
${sectionIds.map(id => renderSection(id, t.sections[id], studio)).join('\n')}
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
// Preserve the product links as well as the main Creators navigation entry.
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
