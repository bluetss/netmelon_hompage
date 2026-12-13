// Shared final rendering for the Korean templates and English snapshots.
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
      t('외국어에 많은 시간과 비용을 들여도 대화할 때 원하는 표현이 떠오르지 않을 수 있습니다. 네트멜론은 말하기 훈련을 어렵게 만드는 문제를 기술로 해결합니다.', 'Even after years of study, the right words can be hard to find in conversation. We build tools to make speaking training more effective and accessible.') + '</p>');
  }
  if (page === 'ir.html') {
    html = html.replace(/<p class="ir-kicker">[^<]*<\/p>\s*<h1[^>]*>.*?<\/h1>(?:<p class="ir-subtitle" data-business>.*?<\/p>)?/,
      '<p class="ir-kicker">Investor Relations</p><h1 class="ir-title wide">' + t('말하기 훈련의 시간과 비용을 줄이는 기술', 'Making speaking training more efficient') + '</h1><p class="ir-subtitle" data-business>' +
      t('네트멜론은 외국어로 직접 말하고 싶은 사람들을 위해 음성 기술과 개인별 훈련 추천, 콘텐츠 제작 도구를 개발합니다. 내팝퀴즈 구독을 중심으로 크리에이터와 함께 다양한 언어권에 훈련 콘텐츠를 제공하는 사업을 키워갑니다.', 'Netmelon develops speech technology, personalized recommendations and creation tools for people who want to speak another language. Our growth strategy combines Naepopquiz subscriptions with creator partnerships to reach more language communities.') + '</p>');;
  }
  if (page === 'creators.html') {
    html = html.replace(/<aside class="creator-contents">[\s\S]*?<\/aside>/, '');
    html = html.replace(/<section class="creator-section" id="([^"]+)"><h2>(.*?)<\/h2>([\s\S]*?)<\/section>/g,
      '<details class="creator-section creator-topic" id="$1" name="creator-guide"><summary>$2</summary><div class="creator-topic-body">$3</div></details>');
    html = html.replace(/<nav class="creator-breadcrumb"[^>]*>[\s\S]*?<\/nav>/, '');
    html = html.replace(/<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/, nav => nav.replaceAll(' class="is-current"', '').replace(/(<a)( href="(?:\/en)?\/creators")/, '$1 class="is-current"$2'));
  }
  return html;
}
