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
