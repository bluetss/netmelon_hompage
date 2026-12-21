// Shared final rendering for the Korean templates and English snapshots.
export function overview(file, html, identity) {
  const en = file.startsWith('en/');
  const page = file.replace(/^en\//, '');
  const prefix = en ? '/en' : '';
  const t = (ko, english) => en ? english : ko;
  if (!file.startsWith("partials/")) html = html.replace(/<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/g, nav => {
    const anchors = [...nav.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(m=>m[0]);
    if (!anchors.some(a=>!a.includes('class="lang-link"') && a.includes('/creators"'))) anchors.push('<a href="'+prefix+'/creators">'+t('크리에이터','Creators')+'</a>');
    if (!anchors.some(a=>!a.includes('class="lang-link"') && /#naepopquiz-app|\/products\/naepopquiz/.test(a))) anchors.push('<a href="'+prefix+'/products/naepopquiz">'+t('제품소개','Products')+'</a>');
    const ordered = ['company','product','research','problems','careers','creators','ir','announcement'].map(key=>anchors.find(a=>!a.includes('class="lang-link"') && (key==='product' ? /#naepopquiz-app|\/products\/naepopquiz/.test(a) : a.includes('/'+key+'"')))).filter(Boolean).map(a=>a.replace('>회사 공고</a>','>공고</a>'));
    return nav.replace(/(<nav[^>]*>)[\s\S]*<\/nav>/, '$1\n        '+[...ordered,...anchors.filter(a=>a.includes('class="lang-link"'))].join('\n        ')+'\n      </nav>');
  });
  if (page === 'index.html' || page === 'company.html') {
    const home = page === 'index.html';
    if (home) {
      const studioStart = html.indexOf('<section class="product-feature" id="naepopquiz-studio"');
      html = html.slice(0, studioStart).replace(/\s*<a class="story-link creator-guide-link"[^>]*>.*?<\/a>/g, '') + html.slice(studioStart);
      const track = html.match(/<div class="app-shot-track">[\s\S]*?<\/div>/)?.[0];
      const shot = track?.match(/<figure class="app-shot shot-2"[^>]*>[\s\S]*?<\/figure>/)?.[0];
      if (shot) html = html.replace(shot, '').replace('<div class="studio-shot-track">', '<div class="studio-shot-track">' + shot);
    }
    const text = home ? identity.freedomStatement : identity.companyIntroBody;
    html = html.replace(/<p class="overview-links">.*?<\/p>/g, '');
    html = html.replace(/<\/h1>(?:<p class="overview-copy">.*?<\/p>)?/, '</h1><p class="overview-copy">' + text + '</p>');;
  }
  if (page === 'problems.html') {
    html = html.replace(/<h1>.*?<\/h1>\s*<p class="problems-hero-copy">.*?<\/p>/,
      '<h1>' + t('하고 싶은 말이 실제로 입 밖으로 나오기까지.', 'From knowing the words to saying them.') + '</h1><p class="problems-hero-copy">' +
      t('외국어에 많은 시간과 비용을 들여도 대화할 때 원하는 표현이 떠오르지 않을 수 있습니다. 네트멜론은 말하기를 어렵게 만드는 문제를 기술로 해결합니다.', 'Even after years of study, the right words can be hard to find in conversation. At Netmelon, we use technology to help people say what they mean in another language.') + '</p>');
  }
  if (page === 'ir.html') {
    html = html.replace(/(?:<p class="ir-kicker">[^<]*<\/p>\s*)?<h1[^>]*>.*?<\/h1>(?:<p class="ir-subtitle" data-business>.*?<\/p>)?/,
      '<h1 class="ir-title wide">' + t('말하기 훈련의 시간과 비용을 줄이는 기술', 'Making speaking training more efficient') + '</h1><p class="ir-subtitle" data-business>' +
      t('네트멜론은 외국어로 직접 말하고 싶은 사람들을 위해 음성 기술과 개인별 훈련 추천, 콘텐츠 제작 도구를 개발합니다. 내팝퀴즈 구독을 중심으로 크리에이터와 함께 다양한 언어권에 훈련 콘텐츠를 제공하는 사업을 키워갑니다.', 'Netmelon develops speech technology, personalized recommendations and creation tools for people who want to speak another language. Our growth strategy combines Naepopquiz subscriptions with creator partnerships to reach more language communities.') + '</p>');;
  }
  if (page === 'creators.html') {
    const explanations = [
      ['content','예를 들어 여행 영상에서 주문하는 장면을 골라 짧은 회화장으로 만들어 보세요. 구독자가 영상에서 들은 대화를 직접 말해 볼 수 있습니다.','Turn the ordering scene from a travel video into a short dialogue so viewers can say the lines themselves.'],
      ['challenges','예를 들어 이번 주에는 카페에서 주문하기, 다음 주에는 메뉴 바꿔 주문하기처럼 하나의 주제를 여러 미션으로 나눠 보세요.','Build a series of challenges around one theme. Start with ordering at a café and follow up with changing an order.'],
      ['announcements','유튜브 영상 설명란과 SNS에는 훈련 링크를, 내팝퀴즈 채널에는 강좌 신청 링크를 올려 보세요. 영상을 본 구독자가 직접 훈련해 보고 다음 강좌를 찾을 수 있습니다.','Share a training link in your video description or social post and add your course registration link to your Naepopquiz channel. Viewers can try the material before they sign up.'],
      ['management','채널 이름과 소개, 사진, 외부 링크를 정리해 누가 만든 자료인지 알리세요. 공동 작업이나 운영자 변경이 필요할 때에는 소유권 이전 절차와 수신 계정을 확인한 뒤 진행하세요.','Keep your channel name, description, photo and external links up to date so viewers know who created the material. Before transferring ownership, review the transfer procedure and the receiving account.'],
      ['how-it-works','먼저 권리를 가진 짧은 자료 한 편으로 시작해 보세요. 등록한 콘텐츠를 직접 열어 뜻·해설과 훈련 흐름을 확인한 뒤, 실제 구독자에게 링크를 공유하는 순서로 진행하면 됩니다.','Start with one short piece of material you have the right to use. Open it yourself to check the explanations and training flow, then share the link with your audience.'],
      ['faq','기존 채널을 계속 운영하면서 내팝퀴즈를 훈련 공간으로 연결할 수 있습니다. 아래 질문에서 등록 자료와 공유 방식에 관한 안내를 확인하세요.','Keep running your existing channel while using Naepopquiz as a training space. The questions below explain how materials and sharing work.'],
      ['contact','콘텐츠 제작은 스튜디오에서 시작하세요. 크리에이터 협업이나 수익화 조건이 궁금하다면 채널과 만들고 싶은 콘텐츠의 종류를 간단히 적어 문의해 주세요.','Start creating in Studio. For partnership or monetization questions, describe your channel and the kind of training material you want to share.'],
    ];
    for (const [id, ko, english] of explanations) {
      const pattern = new RegExp('(<section class="creator-section" id="'+id+'"><h2>.*?</h2>)(?:<p class="creator-context">.*?</p>)?');
      html = html.replace(pattern, '$1<p class="creator-context">'+(en?english:ko)+'</p>');
    }
    if (!html.includes('scripts/creator-guide.js')) html=html.replace('</body>', '<script src="/scripts/creator-guide.js" defer></script></body>');
    html = html.replace(/<nav class="creator-breadcrumb"[^>]*>[\s\S]*?<\/nav>/, '');
    if (!file.startsWith("partials/")) html = html.replace(/<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/, nav => nav.replaceAll(' class="is-current"', '').replace(/(<a)( href="(?:\/en)?\/creators")/, '$1 class="is-current"$2'));
  }
  if (page === 'research.html') {
    html = html.replace(/<th scope="col">(?:구현 상태|Implementation|Implementation status|Status)<\/th>/g, '')
      .replace(/<td class="research-implementation-state">[\s\S]*?<\/td>/g, '')
      .replace(/<p class="research-checklist-legend">.*?<\/p>/g, '');
    if (!html.includes('research-actions')) html=html.replace('</main>', '<section class="research-actions" aria-label="'+t('내팝퀴즈 시작하기','Try Naepopquiz')+'"><h2>'+t('직접 말하기 훈련을 시작해 보세요.','Put speaking training into practice.')+'</h2><div data-install-dock></div></section></main>');
  }
  return html;
}
