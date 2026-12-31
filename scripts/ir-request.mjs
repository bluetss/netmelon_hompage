export const irQuestions = [
  [
    "네트멜론은 어떤 회사인가요?",
    "사람들이 자신의 생각을 직접 말하고 표현할 수 있도록 돕는 언어 기술 기업입니다.",
    "What is Netmelon?",
    "A language technology company that helps people express their own thoughts in another language.",
    "회사",
    "Company"
  ],
  [
    "어떤 문제를 해결하나요?",
    "외국어 표현을 알아도 필요한 순간에 떠올려 말하기 어려운 문제를 해결합니다.",
    "What problem do you solve?",
    "People often know words and expressions but struggle to recall and use them when they need them.",
    "문제",
    "Problem"
  ],
  [
    "내팝퀴즈는 어떤 제품인가요?",
    "쉐도잉 중심 언어 훈련 에이전트 앱입니다. 쉐도잉 등을 개인별 훈련 계획으로 연결합니다.",
    "What is Naepopquiz?",
    "A shadowing-first language training app with a personal training agent. It connects shadowing and other training activities through personalized training plans.",
    "제품",
    "Product"
  ],
  [
    "기존 서비스와 무엇이 다른가요?",
    "콘텐츠 발견, 나의 상황에 맞는 콘텐츠 제작, 훈련 계획과 재훈련을 하나의 흐름으로 연결합니다.",
    "What makes it different?",
    "It connects content discovery, content creation for real-life situations, training plans, and review in one experience.",
    "차별점",
    "Difference"
  ],
  [
    "에이전트는 무엇을 하나요?",
    "사용자의 목표와 훈련 기록을 바탕으로 훈련할 내용과 계획을 제안합니다.",
    "What does the agent do?",
    "It recommends what to train on and helps users plan their training based on their goals and training history.",
    "에이전트",
    "Agent"
  ],
  [
    "콘텐츠는 어떻게 확장하나요?",
    "사용자와 크리에이터가 스튜디오에서 콘텐츠를 만들고, 피드·채널·챌린지룸으로 공유합니다.",
    "How does content grow?",
    "Users and creators make content in Studio and share it through feeds, channels, and Challenge Rooms.",
    "콘텐츠",
    "Content"
  ],
  [
    "어떻게 수익을 만드나요?",
    "프리미엄 구독과 추가 크레딧 판매를 기반으로 크리에이터 수익화를 연결합니다.",
    "How do you make money?",
    "Through premium subscriptions and additional credit purchases, with monetization opportunities for creators.",
    "수익 모델",
    "Business model"
  ],
  [
    "어떤 시장을 대상으로 하나요?",
    "외국어를 직접 사용하려는 전 세계 개인과 학교·직장 등의 훈련 수요를 대상으로 합니다.",
    "Who is it for?",
    "People worldwide who want to use another language, with applications in schools and workplaces.",
    "대상 시장",
    "Market"
  ]
];
export function irQuestionCards(locale) {
  const en=locale==='en', q=en?2:0, a=en?3:1;
  return irQuestions.map((row,i)=>`<article class="ir-slide ir-question-slide" id="ir-question-${i+1}"><div class="ir-slide-inner"><p class="ir-question" data-company-component="eyebrow">${row[q]}</p><h2 class="ir-title wide">${row[a]}</h2></div></article>`).join('\n');
}
const briefRows = [
  ['해결하는 문제','아는 표현이 말로 나오지 않는 어려움','Problem','Knowing what to say but struggling to say it'],
  ['제품','내팝퀴즈, 쉐도잉 중심의 개인화 언어 훈련 에이전트 앱','Product','Naepopquiz, a personal language training agent built around shadowing'],
  ['차별점','레벨 테스트나 사전 설문 없이 콘텐츠를 발견하거나 만들어 즉시 훈련','What’s different','Find or create content and start training without a placement test or survey'],
  ['훈련 에이전트','목표와 훈련 기록에 맞춘 개인별 계획','Training agent','Plans tailored to individual goals and training history'],
  ['콘텐츠 생태계','사용자와 크리에이터가 SNS처럼 훈련 콘텐츠를 발견하고 공유','Content','A social feed where users and creators discover and share training content'],
  ['비즈니스 모델','프리미엄 구독 및 추가 크레딧 판매','Revenue','Premium subscriptions and additional credits'],
  ['목표 시장','AI 기반 개인화 언어 훈련 시장','Market','AI-powered personalized language training']
];

function mobileBrief(en) {
  const facts = en ? [
    ['Product', 'Naepopquiz', 'A personal agent for language shadowing'],
    ['Differentiation', 'Discover and train instantly', 'Share in a feed or create a scenario. No placement test or survey.'],
    ['Business model', 'Subscriptions and credits', 'Personalized training and creator content'],
    ['Market', 'AI-powered language training', 'Speaking first, then other skills.']
  ] : [
    ['Product', '내팝퀴즈', '쉐도잉 중심의 개인화 언어 훈련 에이전트 앱'],
    ['Differentiation', '발견하는 순간, 훈련이 시작됩니다', 'SNS처럼 콘텐츠를 발견하고 공유하며, 레벨 테스트나 사전 설문 없이 원하는 상황에 맞는 콘텐츠를 만들어 즉시 훈련합니다.'],
    ['Business model', '프리미엄 구독과 크레딧 판매', '개인화 훈련 서비스와 크리에이터 콘텐츠 생태계'],
    ['Market', 'AI 기반 개인화 언어 훈련 시장', '외국어 말하기에서 시작해 개인의 역량을 높이는 훈련 플랫폼으로 확장합니다.']
  ];
  return `<dl class="ir-mobile-brief">${facts.map(([label, title, detail]) =>
    `<div><dt lang="en">${label}</dt><dd>${title}</dd>${detail ? `<dd>${detail}</dd>` : ''}</div>`
  ).join('')}</dl>`;
}

function irSummary(locale) {
  const en = locale === 'en';
  const rows = briefRows.map(row => `<div class="ir-summary-item"><dt>${row[en?2:0]}</dt><dd>${row[en?3:1]}</dd></div>`).join('');
  return `<div class="ir-summary"><h1 class="ir-question" data-company-component="eyebrow">${en?'Netmelon Investor Brief':'네트멜론 투자 개요'}</h1><p class="ir-brief-headline">${en?'Language technology that helps people put their thoughts into words':'생각을 말과 표현으로 연결하는 언어 기술 기업'}</p><dl class="ir-summary-list">${rows}</dl>${mobileBrief(en)}</div>`;
}
// A single contact panel for the Korean and English company pages.
export const irLead = {
  ko: '이메일 주소를 남겨 주시면 연락드릴게요.',
  en: 'Leave your email address and our CEO will contact you directly.',
};

export function irRequest(locale) {
  const en = locale === 'en';
  const email = en ? 'Email' : '이메일 주소';
  const privacy = en ? '/en/company-privacy' : '/company-privacy?lang=ko';
  const consent = en
    ? 'By submitting, you agree we can use your email address and any replies to handle your inquiry.'
    : '문의 시 이메일 주소와 회신 내용을 답변에 사용하는 데 동의합니다.';

  return `<article class="ir-slide ir-request-slide" id="ir-request">
        <div class="ir-slide-inner ir-final-inner">${irSummary(locale)}<div class="ir-request-panel">
          <p class="ir-subtitle" id="ir-title">${irLead[locale]}</p>
          <form data-ir-contact-only="true" id="ir-request-form" aria-labelledby="ir-title" method="post" novalidate>
            <div class="ir-form-grid">
              <div class="ir-entry">
                <label class="ir-field">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <rect x="2.5" y="4.5" width="19" height="15" rx="3.5"/>
                    <path d="m3.5 6.5 7.2 5.4a2.2 2.2 0 0 0 2.6 0l7.2-5.4"/>
                  </svg>
                  <input type="email" name="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="200" aria-label="${email}" placeholder="${email}" required>
                </label>
                <input type="text" name="website" tabindex="-1" autocomplete="off" hidden aria-hidden="true">
                <button type="submit" name="consent" value="agree" disabled class="button primary"><svg class="ir-action-spinner" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="42 16"/></svg><svg class="ir-action-check" width="20" height="20" viewBox="0 -960 960 960" aria-hidden="true"><path fill="currentColor" d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg><span class="ir-submit-label">${en ? 'Contact' : '연락하기'}</span></button>
              </div>

            </div>
            <p class="ir-status" id="ir-request-status" role="status" tabindex="-1" aria-live="polite"></p>
          </form>
          <dialog class="ir-consent-dialog" id="ir-consent-dialog" aria-labelledby="ir-consent-title">
            <div class="ir-consent-heading"><h2 id="ir-consent-title">${en?'Personal information':'개인정보 수집·이용 동의'}</h2><button type="button" data-ir-cancel aria-label="${en?'Close':'닫기'}">×</button></div>
            <dl><dt>${en?'Information collected':'수집 항목'}</dt><dd>${en?'Email address':'이메일 주소'}</dd>
            <dt>${en?'Purpose':'이용 목적'}</dt><dd>${en?'Responding to your contact request':'연락 요청 접수와 후속 연락'}</dd>
            <dt>${en?'Retention':'보유 기간'}</dt><dd>${en?'Until your request and any follow-up discussions are concluded.':'요청 처리가 끝날 때까지. 후속 협의가 계속되면 협의에 필요한 기간 동안 보관합니다.'}</dd></dl>
            <p class="ir-consent" id="ir-consent">${en?'You may decline. We need your consent to accept the request.':'동의를 거부할 수 있으며, 동의하지 않으면 연락 요청을 접수할 수 없습니다.'} <a target="_blank" rel="noopener" href="${privacy}">${en?'Privacy Policy':'개인정보처리방침'}</a></p>
            <button class="button primary" type="button" data-ir-agree>${en?'Agree and send':'동의하고 보내기'}</button>
          </dialog>
        </div></div>
      </article>`;
}
