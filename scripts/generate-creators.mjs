import {overview} from './company-overview.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// The short answers also appear in the FAQ. Keep the conditions identical.
const availability = {
  ko: '국가별 약관과 제출 서류 안내가 공개된 뒤 신청이 열립니다. 지급은 국가별로 별도 개시됩니다.',
  en: 'Applications open by country after local terms and document requirements are published. Payouts open separately.',
};
const minimum = {
  ko: '세금과 본인이 부담하는 수수료를 뺀 지급 가능 잔액이 10만 원 이상이어야 합니다. 그보다 적으면 다음 지급 회차로 이월됩니다.',
  en: 'Your available balance must reach KRW 100,000 after taxes and fees you pay. Smaller balances carry over to the next payout cycle.',
};
const copy = {
  ko: {
    title: '크리에이터를 위한 내팝퀴즈',
    description: '영상 대본과 교재로 말하기 연습을 만들어 새로운 고객을 만나세요. 내 채널에서 교재와 강좌를 소개하고 프리미엄 구독 수익 배분에 참여할 기회를 알아보세요.',
    hero: '내 콘텐츠로 새로운 고객을 만나세요',
    intro: '영상 대본이나 교재 속 대화 한 편으로 시작하세요. 내팝퀴즈에서 말하기 연습을 찾는 사람이 내 수업을 직접 경험하고, 채널을 구독하거나 교재와 강좌를 살펴볼 수 있습니다.',
    publishing: '수익화를 신청하지 않아도 채널을 개설하고 콘텐츠를 무료로 게시할 수 있습니다.',
    opportunity: '수익화 승인을 받은 채널은 유료 회원의 유효 쉐도잉 시간에 따라 프리미엄 구독 수익도 나눠 받을 수 있습니다.',
    start: '스튜디오에서 첫 연습 만들기',
    toc: '크리에이터 안내',
    topics: '전체 주제',
    related: '관련 도움말',
    links: {
      copyright: '저작권 정책',
      'community-guidelines': '커뮤니티 운영정책',
      support: '문의 접수 및 답변 확인',
    },
    sections: {
      eligibility: {
        label: '누가 참여할 수 있나요?',
        intro: '콘텐츠 제작에는 국적 제한이 없습니다. 직접 만들었거나 공개할 권리가 있는 자료만 게시하세요.',
        features: [
          ['수익화 신청 대상', '현재 정책상 신청 대상 국가는 한국과 미국입니다. 일본과 태국은 검토 중입니다. 개인은 거주 국가, 개인사업자와 법인은 등록 국가를 선택하세요.'],
          ['신청 가능 시점', availability.ko],
        ],
      },
      application: {
        label: '수익화는 어떻게 신청하나요?',
        intro: '앱의 ‘채널 관리’에서 내 채널을 선택하고 ‘수익화 신청’에서 접수 가능 여부를 확인하세요.',
        steps: [
          '접수가 열리면 약관을 읽고 동의한 뒤 콘텐츠를 공개하고 수익을 얻을 권리가 있는지 확인하세요.',
          '개인, 개인사업자, 법인 중 지급받을 명의를 선택하고 본인 확인을 마치세요. 필요한 경우 사업자 등록과 대리 권한도 증명하세요.',
          '세무상 거주 국가를 신고하세요. 안내된 보안 양식에서 수취 계좌를 확인하고 요청받은 서류를 제출하세요.',
        ],
        note: '승인만으로 수익이나 지급이 보장되지는 않습니다.',
      },
      payouts: {
        label: '정산과 지급은 언제 되나요?',
        steps: [
          '내팝퀴즈가 App Store와 Google Play에서 받은 프리미엄 구독료를 확인하고 비용과 준비금을 뺀 뒤 배분액을 확정합니다.',
          minimum.ko,
          '해당 국가에서 지급이 시작되고 세무 정보와 계좌 확인이 끝나야 송금할 수 있습니다. 지급 보류 사유가 있으면 먼저 해결해야 합니다. 송금 후 입금 시점은 은행에 따라 다릅니다.',
        ],
      },
      support: {
        label: '문의와 이의제기',
        features: [
          ['입금이 늦어지나요?', '‘크리에이터 수익’에서 정산 기간과 잔액, 지급 보류 사유를 확인하세요. 추가 확인 요청이 있으면 안내에 따라 정보를 보완하세요.'],
          ['결과에 이의가 있나요?', '결정 안내에 적힌 이의제기 절차를 따르세요. 도움이 필요하면 채널명, 해당 기간, 이의가 있는 항목을 알려 주세요. 문의에 신분증이나 계좌번호를 넣지 마세요.'],
        ],
      },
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
        intro: '수익화 승인 후 계약이 발효되면 배분 요건을 충족한 공개 콘텐츠로 유료 회원이 직접 따라 말한 연습만 인정됩니다. 조회, 듣기, 퀴즈는 포함되지 않습니다.',
        features: [
          ['한 번 만든 수업의 가치', '프리미엄 회원이 늘어나면 이미 공개한 연습도 더 많은 사람에게 쓰일 기회가 생깁니다. 수익화 승인 후에는 교재를 사지 않은 유료 회원이 내 콘텐츠로 연습한 시간도 배분에 반영될 수 있습니다.'],
          ['내 채널의 배분 기준', '유료 회원의 전체 유효 쉐도잉 시간 중 내 콘텐츠가 차지하는 비중으로 배분합니다. 무료 프로모션 기간의 연습은 제외됩니다.'],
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
          ['대상 국가인데 왜 신청할 수 없나요?', availability.ko, 'application'],
          ['AI로 만든 콘텐츠도 수익을 얻을 수 있나요?', '스튜디오에서 AI로 만든 콘텐츠에도 같은 기준이 적용됩니다. 결과물을 확인하고 원자료를 사용할 권리가 있다는 증빙을 보관하세요.', 'business-model'],
          ['지급 기준에 못 미치면 어떻게 되나요?', minimum.ko, 'payouts'],
          ['기존 채널이나 강의를 옮겨야 하나요?', '기존 채널과 판매처는 그대로 운영하세요. 내팝퀴즈에는 직접 공개할 수 있는 분량만 골라 올리고, 두 곳을 연습 링크로 연결할 수 있습니다.'],
          ['유튜브 주소만 넣으면 연습이 만들어지나요?', '사용할 대본이나 표현을 준비해 주세요. 스튜디오에서 직접 입력하거나 지원하는 문서를 첨부할 수 있습니다.'],
          ['콘텐츠를 만들 때 비용이 드나요?', 'AI로 만들거나 보완하면 이용량이 차감될 수 있습니다. 실행 전에 스튜디오에서 필요한 이용량을 확인하세요.'],
          ['교재 판매와 구독 수익 배분은 어떻게 다른가요?', '주문·결제·환불은 직접 연결한 외부 스토어에서 처리합니다. 판매액은 프리미엄 구독 수익 배분에 포함되지 않습니다.', 'announcements']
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
    publishing: 'You can open a channel and publish for free without applying for monetization.',
    opportunity: 'Approved channels can also earn a share of Premium subscription revenue based on paying members’ eligible shadowing time.',
    start: 'Create your first practice session',
    toc: 'For creators',
    topics: 'All topics',
    related: 'Related help',
    links: {
      copyright: 'Copyright policy (in Korean)',
      'community-guidelines': 'Community guidelines (in Korean)',
      support: 'Contact support and check replies',
    },
    sections: {
      eligibility: {
        label: 'Who can participate?',
        intro: 'You can create content regardless of nationality. Only publish material you own or have permission to share.',
        features: [
          ['Eligible countries', 'The current policy covers applications from South Korea and the US. Japan and Thailand are under review. If you apply as an individual, use your country of residence. Sole proprietors and companies use their country of registration.'],
          ['When applications open', availability.en],
        ],
      },
      application: {
        label: 'How do I apply for monetization?',
        intro: 'In the app, open Channel management and choose your channel. Check availability under Monetization application.',
        steps: [
          'If applications are open, review and accept the terms and confirm your rights to publish and monetize the content.',
          'Choose an individual, sole proprietor or company as the payee. Verify your identity and, if required, business registration and authority to act.',
          'Declare your country of tax residence. Use the secure form to verify your payout account and submit the requested documents.',
        ],
        note: 'Approval alone does not guarantee earnings or payment.',
      },
      payouts: {
        label: 'When do I get paid?',
        steps: [
          'We confirm Premium payments received from the App Store and Google Play, then deduct costs and reserves before finalizing your share.',
          minimum.en,
          'Transfers require payouts to be open in your country, verified tax and account details and no outstanding holds. Bank processing times vary.',
        ],
      },
      support: {
        label: 'Help and appeals',
        features: [
          ['Payment delayed?', 'In Creator earnings, check the statement period, balance and any holds. Complete any requested verification.'],
          ['Disagree with a decision?', 'Follow the appeal instructions in the notice. For help, include your channel name, period and disputed item. Never send ID documents or account numbers in a support request.'],
        ],
      },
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
        intro: 'Once your channel is approved and your agreement takes effect, only paying members’ shadowing of eligible public lessons counts. Views, listening and quizzes are excluded.',
        features: [
          ['A lesson can keep earning', 'As Premium membership grows, more people may practice with lessons you’ve already published. Once your channel is approved, a paying member’s practice can count even if they never buy your book.'],
          ['How we calculate your share', 'Your share depends on the proportion of all eligible shadowing time that paying members spend on your content. Practice during free promotional periods is excluded.'],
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
          ['Why can’t I apply from an eligible country?', availability.en, 'application'],
          ['Can I earn from AI-generated content?', 'The same rules apply to lessons created with AI in Studio. Check the results and keep proof of your rights to the source material.', 'business-model'],
          ['What if I’m below the payout threshold?', minimum.en, 'payouts'],
          ['Do I need to move my existing channel or course?', 'Keep your channel and store where they are. Publish only the excerpts you have permission to share and link to the exercise from your existing material.'],
          ['Can I use a YouTube URL alone?', 'Bring the script or expressions you want to teach. You can type them into Studio or attach a supported document.'],
          ['Does creating content cost anything?', 'Generating or completing content with AI may use your allowance. Check the usage shown in Studio before you start.'],
          ['How do book sales differ from revenue sharing?', 'Your external store handles orders, payments and refunds. Sales are separate from Premium revenue sharing.', 'announcements']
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
const quickTopics = ['eligibility', 'application', 'payouts', 'support'];
const sectionIds = [
  'eligibility', 'application', 'business-model', 'payouts', 'support', 'faq',
  'discovery', 'content', 'how-it-works', 'announcements', 'management',
  'challenges', 'ownership', 'contact',
];
const related = {
  eligibility: ['application', 'how-it-works', 'copyright'],
  application: ['business-model', 'payouts', 'support'],
  'business-model': ['payouts', 'faq'],
  payouts: ['business-model', 'support'],
  support: ['copyright', 'community-guidelines'],
  faq: ['support', 'how-it-works'],
  discovery: ['content', 'management'],
  content: ['how-it-works', 'copyright'],
  'how-it-works': ['announcements', 'challenges'],
  announcements: ['business-model', 'contact'],
  management: ['ownership', 'community-guidelines'],
  challenges: ['management', 'contact'],
  ownership: ['support'],
  contact: ['support'],
};
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const studioLink = (studio, label, primary = false) =>
  `<a class="creator-button${primary ? ' primary' : ''}" href="${studio}">${esc(label)}</a>`;

function topicLink(t, id) {
  return `<a href="#${id}">${esc(t.sections[id].label)}</a>`;
}
function appLink(locale, page) {
  const route = (locale === 'en' ? '/en/' : '/') + page;
  return `<a data-app-info-path="${route}" href="https://naepopquiz.com${route}">${esc(copy[locale].links[page])}</a>`;
}
function renderSection(id, locale, studio) {
  const t = copy[locale], section = t.sections[id];
  const parts = [`<h2 id="${id}-title">${esc(section.heading ?? section.label)}</h2>`];
  if (section.intro) parts.push(`<p>${esc(section.intro)}</p>`);
  if (section.features) {
    const rows = section.features.map(([title, body]) =>
      `<div><dt>${esc(title)}</dt><dd>${esc(body)}</dd></div>`);
    parts.push(`<dl class="creator-features">${rows.join('')}</dl>`);
  }
  if (section.example) parts.push(`<p class="creator-example">${esc(section.example)}</p>`);
  if (section.steps) {
    const rows = section.steps.map(step => Array.isArray(step)
      ? `<li><strong>${esc(step[0])}</strong><p>${esc(step[1])}</p></li>`
      : `<li>${esc(step)}</li>`);
    parts.push(`<ol class="creator-steps">${rows.join('')}</ol>`);
    if (section.action) parts.push(`<p>${studioLink(studio, section.action)}</p>`);
  }
  if (section.note) parts.push(`<p>${esc(section.note)}</p>`);
  if (section.questions) {
    for (const [question, answer, next] of section.questions) {
      parts.push(`<details><summary>${esc(question)}</summary><p>${esc(answer)}</p>${next ? topicLink(t, next) : ''}</details>`);
    }
  }
  if (id === 'support') parts.push(`<p>${appLink(locale, 'support')}</p>`);
  if (id === 'contact') {
    parts.push(`<p><a class="creator-button" href="mailto:creator@netmelonai.com?subject=Creator%20partnership">${esc(section.action)}</a></p>`);
  }
  const links = related[id].map(next => t.sections[next] ? topicLink(t, next) : appLink(locale, next));
  parts.push(`<div class="creator-related"><h3>${esc(t.related)}</h3>${links.join('')}<a class="creator-back" href="#creator-topics">${esc(t.topics)}</a></div>`);
  return `<section class="creator-section" id="${id}" tabindex="-1" aria-labelledby="${id}-title">${parts.join('')}</section>`;
}
for(const locale of ['ko','en']){
 const t=copy[locale],prefix=locale==='en'?'../':'';
 const studio = locale === 'en' ? 'https://naepopquiz.com/en/studio' : 'https://naepopquiz.com/studio';
 const index = `<ul>${sectionIds.map(id => `<li>${topicLink(t, id)}</li>`).join('')}</ul>`;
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
<aside class="creator-contents"><nav aria-label="${t.toc}"><p>${t.toc}</p>${index}</nav></aside>
<article class="creator-document">
<section class="creator-section"><h1>${esc(t.hero)}</h1><p>${esc(t.intro)}</p><p><strong>${esc(t.publishing)}</strong> ${esc(t.opportunity)}</p><p>${studioLink(studio, t.start, true)}</p>
<nav class="creator-topics" id="creator-topics" tabindex="-1" aria-label="${esc(t.topics)}">
<div class="creator-quick">${quickTopics.map(id => topicLink(t, id)).join('')}</div>
<details class="creator-index"><summary>${esc(t.topics)}</summary>${index}</details>
</nav></section>
${sectionIds.map(id => renderSection(id, locale, studio)).join('\n')}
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
