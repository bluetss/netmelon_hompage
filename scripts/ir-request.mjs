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
    "What problem are you solving?",
    "People often know words and expressions but struggle to recall and use them when they need them.",
    "문제",
    "Problem"
  ],
  [
    "내팝퀴즈는 어떤 제품인가요?",
    "쉐도잉 중심 언어 훈련 에이전트 앱입니다. 듣기·쉐도잉·퀴즈를 개인별 훈련 계획으로 연결합니다.",
    "What is Naepopquiz?",
    "A shadowing-first language training app with a personal training agent. It brings listening, shadowing, and quizzes together with personalized training plans.",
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
    "What does the training agent do?",
    "It recommends what to train on and helps users plan their training based on their goals and training history.",
    "에이전트",
    "Agent"
  ],
  [
    "콘텐츠는 어떻게 확장하나요?",
    "사용자와 크리에이터가 스튜디오에서 콘텐츠를 만들고, 피드·채널·챌린지룸으로 공유합니다.",
    "How does the content grow?",
    "Users and creators make content in Studio and share it through feeds, channels, and Challenge Rooms.",
    "콘텐츠",
    "Content"
  ],
  [
    "어떻게 수익을 만드나요?",
    "프리미엄 구독과 추가 크레딧 판매를 기반으로 크리에이터 수익화를 연결합니다.",
    "How does the business make money?",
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
  return irQuestions.map((row,i)=>`<article class="ir-slide ir-question-slide" id="ir-question-${i+1}"><div class="ir-slide-inner"><p class="ir-question" data-company-component="eyebrow">${row[q]}</p><h${i===0?'1':'2'} class="ir-title wide">${row[a]}</h${i===0?'1':'2'}></div></article>`).join('\n');
}
const irShortAnswers = [
  [
    "생각을 말과 표현으로 연결하는 언어 기술 기업",
    "Language technology for self-expression"
  ],
  [
    "아는 표현을 실제로 말하기 어려운 문제",
    "Turning familiar expressions into usable skills"
  ],
  [
    "쉐도잉 중심 언어 훈련 에이전트 앱",
    "A shadowing-first language training app with a personal agent"
  ],
  [
    "콘텐츠 발견·제작·훈련·재훈련의 연결",
    "Discovery, creation, training, and review in one flow"
  ],
  [
    "목표와 기록에 맞는 훈련 추천·계획",
    "Training recommendations and plans tailored to each user"
  ],
  [
    "사용자·크리에이터의 제작과 공유",
    "Content created and shared by users and creators"
  ],
  [
    "프리미엄 구독·추가 크레딧 판매",
    "Premium subscriptions and additional credits"
  ],
  [
    "전 세계 개인·학교·직장의 언어 훈련",
    "Language training for individuals, schools, and workplaces"
  ]
];
function irSummary(locale) {
  const en=locale==='en';
  return `<div class="ir-summary"><h2 class="ir-title wide">${en?'Netmelon at a glance':'네트멜론 한눈에 보기'}</h2><table><thead><tr><th scope="col">${en?'Question':'질문'}</th><th scope="col">${en?'Answer':'답변'}</th></tr></thead><tbody>${irQuestions.map((row,i)=>`<tr><th scope="row">${row[en?2:0]}</th><td>${irShortAnswers[i][en?1:0]}</td></tr>`).join('')}</tbody></table></div>`;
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
          <form id="ir-request-form" aria-labelledby="ir-title" method="post" novalidate>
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
                <button type="submit" name="consent" value="agree" aria-describedby="ir-consent" disabled class="button primary"><span class="ir-submit-label">${en ? 'Contact us' : '문의하기'}</span></button>
              </div>
              <p class="ir-consent" id="ir-consent">${consent} <a target="_blank" rel="noopener" href="${privacy}">${en ? 'Privacy Policy' : '개인정보처리방침'}</a></p>
            </div>
            <p class="ir-status" id="ir-request-status" role="status" tabindex="-1" aria-live="polite"></p>
          </form>
        </div></div>
      </article>`;
}
