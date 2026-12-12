// Shared final rendering for the Korean templates and English snapshots.
const features = [
  ['쉐도잉', '문장을 듣고 소리와 리듬에 맞춰 따라 말합니다.', 'Shadowing', 'Listen to a sentence and speak along with its rhythm.'],
  ['훈련 콘텐츠', '단어와 구동사, 숙어부터 회화와 상황별 리허설까지 골라 훈련합니다.', 'Training content', 'Choose words, phrasal verbs, idioms, conversations or scenario rehearsals.'],
  ['개인화 훈련', '훈련 기록을 살펴보고 더 익히고 싶은 표현을 다시 말합니다.', 'Personal training', 'Use your training history to revisit expressions you want to master.'],
  ['훈련 에이전트', '지난 훈련을 바탕으로 재훈련할 내용을 추천받습니다.', 'Training agent', 'Get suggestions for what to revisit based on past sessions.'],
  ['퀴즈', '익힌 표현을 스스로 떠올리고 답을 확인합니다.', 'Quizzes', 'Recall expressions and check your answers.'],
  ['챌린지룸', '다른 사람과 목표를 정하고 함께 훈련합니다.', 'Challenge rooms', 'Set goals and train with others.'],
  ['크리에이터', '직접 만든 훈련 콘텐츠를 채널에서 공유합니다.', 'Creators', 'Share your own training material on your channel.'],
];
const problems = [
  ['아는 표현도 입 밖으로 나오지 않을 때', '듣고 따라 말한 뒤, 단서 없이 표현을 떠올려 말하는 훈련을 연구합니다.', 'When familiar words escape you', 'We study how speaking along and then recalling phrases without prompts can help.'],
  ['시간을 들여도 성과가 불분명할 때', '어떤 간격으로 몇 번 반복해야 표현을 오래 기억하는지 살펴봅니다.', 'When progress is hard to gauge', 'We examine how the timing and frequency of repetition affect recall.'],
  ['내게 맞는 자료가 없을 때', '직업과 관심사에 맞춰 실제로 나눌 대화를 훈련 자료로 만들 수 있게 합니다.', 'When materials feel irrelevant', 'We help people turn conversations from work and daily life into training material.'],
  ['말할 기회가 부족할 때', '대화 상대를 기다리지 않고 필요한 상황을 미리 리허설할 수 있게 합니다.', 'When speaking opportunities are scarce', 'People can rehearse a conversation on their own before it happens.'],
  ['훈련을 이어가기 어려울 때', '지난 기록을 바탕으로 다음에 다시 말해 볼 표현을 제안합니다.', 'When it is hard to keep going', 'We use training history to suggest what to revisit next.'],
  ['자료 제작에 손이 많이 갈 때', '크리에이터가 기존 원고를 훈련 콘텐츠로 바꾸고 공유하는 과정을 줄입니다.', 'When preparation takes too long', 'We simplify turning existing scripts into material creators can share.'],
];

function list(rows, en) {
  return '<dl class="company-topics">' + rows.map(row => {
    const [title, body] = row.slice(en ? 2 : 0);
    return '\n<div><dt>' + title + '</dt><dd>' + body + '</dd></div>';
  }).join('') + '\n</dl>';
}

export function overview(file, html, identity) {
  const en = file.startsWith('en/');
  const page = file.replace(/^en\//, '');
  const prefix = en ? '/en' : '';
  const t = (ko, english) => en ? english : ko;
  html = html.replace(/<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/g, nav => {
    if (nav.includes('href="' + prefix + '/creators"')) return nav;
    return nav.replace(/(<a[^>]*>[^<]*(?:제품소개|Products)<\/a>)(\s*)(<a[^>]*>[^<]*(?:리서치|Research)<\/a>)\s*(<a[^>]*href="(?:\/en)?\/problems"[^>]*>[^<]*<\/a>)/,
      '$4$2$1$2$3$2<a href="' + prefix + '/creators">' + t('크리에이터', 'Creators') + '</a>');
  });
  if (page === 'index.html' || page === 'company.html') {
    const home = page === 'index.html';
    const text = home ? identity.freedomStatement : identity.companyIntroBody;
    const links = home ? '<p class="overview-links"><a href="' + prefix + '/company">' + t('회사소개', 'About') + '</a><a href="' + prefix + '/research">' + t('말하기 훈련 연구', 'Speaking research') + '</a></p>' : '';
    html = html.replace(/<\/h1>(?:<p class="overview-copy">.*?<\/p>)?(?:<p class="overview-links">.*?<\/p>)?/, '</h1><p class="overview-copy">' + text + '</p>' + links);
    if (home) html = html.replace(/(?:<section id="training-features"[\s\S]*?<\/section>)?(?=<section class="product-feature" id="naepopquiz-studio")/,
      '<section id="training-features" class="product-feature"><h3>' + t('주요 기능', 'Training features') + '</h3>' + list(features, en) + '</section>');
  }
  if (page === 'problems.html') {
    html = html.replace(/<h1>.*?<\/h1>\s*<p class="problems-hero-copy">.*?<\/p>/,
      '<h1>' + t('하고 싶은 말이 실제로 입 밖으로 나오기까지.', 'From knowing the words to saying them.') + '</h1><p class="problems-hero-copy">' +
      t('외국어에 많은 시간과 비용을 들여도 대화할 때 원하는 표현이 떠오르지 않을 수 있습니다. 네트멜론은 말하기 훈련을 어렵게 만드는 문제를 기술로 해결합니다.', 'Even after years of study, the right words can be hard to find in conversation. We build tools to make speaking training more effective and accessible.') + '</p>')
      .replace(/(<section class="problems-collection"[^>]*>)(?:<div id="customer-problems"[\s\S]*?<\/dl><\/div>)?/, '$1<div id="customer-problems" class="problems-section-head"><h2>' + t('훈련을 어렵게 만드는 여섯 가지 문제', 'Six obstacles to speaking') + '</h2>' + list(problems, en) + '</div>');
  }
  if (page === 'ir.html') {
    html = html.replace(/<p class="ir-kicker">[^<]*<\/p>\s*<h1[^>]*>.*?<\/h1>(?:<p class="ir-subtitle" data-business>.*?<\/p>)?/,
      '<p class="ir-kicker">Investor Relations</p><h1 class="ir-title wide">' + t('말하기 훈련의 시간과 비용을 줄이는 기술', 'Making speaking training more efficient') + '</h1><p class="ir-subtitle" data-business>' +
      t('네트멜론은 외국어로 직접 말하고 싶은 사람들을 위해 음성 기술과 개인별 훈련 추천, 콘텐츠 제작 도구를 개발합니다. 내팝퀴즈 구독을 중심으로 크리에이터와 함께 다양한 언어권에 훈련 콘텐츠를 제공하는 사업을 키워갑니다.', 'Netmelon develops speech technology, personalized recommendations and creation tools for people who want to speak another language. Our growth strategy combines Naepopquiz subscriptions with creator partnerships to reach more language communities.') + '</p>');
  }
  return html;
}
