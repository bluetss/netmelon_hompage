import {irRequest} from './ir-request.mjs';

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
      t('면접이 일주일 남은 사람을 만나 첫 답변을 듣고, 일주일 뒤 처음 듣는 질문을 건넵니다. 이렇게 현장에서 훈련의 효과를 확인하고, 훈련을 이어 갈 조건을 함께 찾습니다.', 'How does someone answer a new question a week after rehearsing for an interview? We want to test what carries over to real conversations and what keeps people coming back.') + '</p>');
  }
  if (page === 'ir.html') {
    html = html.replace(/<article\b[^>]*\bid="ir-request"[^>]*>[\s\S]*?<\/article>/, irRequest(en ? 'en' : 'ko'));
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
