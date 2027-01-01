// Editorial presentation only. The CMS announcement type and publishing rules stay intact.
export function pressLabel(item, locale) {
  if (item.editorialFormat !== 'press-release') return '';
  return locale === 'en' ? 'Press release' : '보도자료';
}

export function announcementMeta(item, locale) {
  return [pressLabel(item, locale), {text: item.publishedAt.replaceAll('-', '.'), dateTime: item.publishedAt}];
}

export function pressBody(item, locale, escape) {
  const en = locale === 'en';
  const product = en ? '/en/products/naepopquiz' : '/products/naepopquiz';
  const blocks = item.body.replaceAll('\r\n', '\n').trim().split(/\n\s*\n/);
  const copy = blocks.map(block => {
    const heading = /^##\s+([^\n]+)$/.exec(block.trim());
    if (heading) return '<h2 data-company-component="item-title">' + escape(heading[1]) + '</h2>';
    return '<p>' + escape(block.trim()) + '</p>';
  });
  return [
    ...copy,
    '<div class="press-contact">',
    '<a href="' + product + '">' + (en ? 'Explore Naepopquiz' : '내팝퀴즈 제품소개') + '</a>',
    '<span>' + (en ? 'Media contact' : '보도 문의') + ' <a href="mailto:netmelon@netmelonai.com">netmelon@netmelonai.com</a></span>',
    '</div>',
  ].join('\n          ');
}
