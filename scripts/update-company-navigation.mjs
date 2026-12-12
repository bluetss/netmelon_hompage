import {overview} from './company-overview.mjs';
import {readFile, writeFile, readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFile(path.join(root, file), 'utf8');
const write = (file, html) => writeFile(path.join(root, file), html);
const identities = {};
for (const locale of ['ko', 'en']) {
  identities[locale] = JSON.parse(await read('data/company-source.' + locale + '.json')).identity;
}
async function update(directory = '') {
  for (const entry of await readdir(path.join(root, directory), {withFileTypes:true})) {
    if (['dist', '.git', 'node_modules'].includes(entry.name)) continue;
    const file = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (['en','problems','announcements','partials'].includes(entry.name)) await update(file);
      continue;
    }
    if (!entry.name.endsWith('.html')) continue;
    const en = file.startsWith('en/');
    let html = await read(file);
    html = html.replace(/\s*<a\b[^>]*href="\/(?:en\/)?documents"[^>]*>(?:공식 문서|Documentation)<\/a>/g, '');
    html = html.replace(/href="\/(?:en\/)?documents"/g,
      'href="/' + (en ? 'en' : '') + '#official-documents"');
    if (['index.html', 'index.template.html', 'en/index.html'].includes(file) &&
        !html.includes('class="product-feature"')) {
      const product = html.match(/<article\b[^>]*id="naepopquiz-app"[\s\S]*?<\/article>/)?.[0];
      const studio = html.match(/<article\b[^>]*id="naepopquiz-studio"[\s\S]*?<\/article>/)?.[0];
      if (!product || !studio) throw Error('Product or Studio section missing');
      const feature = studio
        .replace(/<article[^>]*>/, '<section class="product-feature" id="naepopquiz-studio" aria-labelledby="home-studio-title">')
        .replace('</article>', '</section>')
        .replace('class="story-content"', 'class="product-feature-content"')
        .replace('<h2 id="home-studio-title">', '<h3 id="home-studio-title">')
        .replace(/(<h3 id="home-studio-title">[\s\S]*?)<\/h2>/, '$1</h3>');
      const entries = en
        ? [['about', 'App features'], ['help', 'Help and support'], ['policies', 'Terms and policies']]
        : [['about', '앱 기능 안내'], ['help', '사용 안내 및 지원'], ['policies', '약관 및 정책']];
      const prefix = en ? 'en/' : '';
      const links = entries.map(([slug, label]) => '<li><a class="story-link" data-app-info-path="/' + prefix + slug + '" href="https://naepopquiz.com/' + prefix + slug + '">' + label + '</a></li>').join('');
      const docs = '<section class="product-feature" id="official-documents" aria-labelledby="product-documents-title"><h3 id="product-documents-title">' + (en ? 'Official documentation' : '공식 문서') + '</h3><ul>' + links + '<li><a class="story-link" href="/' + prefix + 'creators">' + (en ? 'Studio and creator guide' : '스튜디오·크리에이터 안내') + '</a></li></ul></section>';
      const composed = product.replace('story-section magnetic-section app-panel', 'story-section app-panel product-overview')
        .replace(/\s*<\/div>\s*<\/article>$/, feature + docs + '</div></article>');
      html = html.replace(product, composed).replace(studio, '');
    }
    if (file.endsWith('announcements/naepopquiz-product-documentation.html') &&
        !html.includes('data-announcement-resources')) {
      const links = en
        ? '<nav data-announcement-resources aria-label="Product resources"><a href="/en#naepopquiz-app">Products</a> · <a href="/en/documents">Documentation</a> · <a href="/en/research">Research</a></nav>'
        : '<nav data-announcement-resources aria-label="제품 안내"><a href="/#naepopquiz-app">제품소개</a> · <a href="/documents">공식 문서</a> · <a href="/research">리서치</a></nav>';
      html = html.replace('</main>', links + '</main>');
    }
    html = html.replace(/class="story-link" href="https:\/\/naepopquiz.com\/((?:en\/)?(?:about|help|policies))"/g,
      'class="story-link" data-app-info-path="/$1" href="https://naepopquiz.com/$1"');
    html = overview(file, html, identities[en ? "en" : "ko"]);
    await write(file, html.replace(/^[ \t]+$/gm, ''));
  }
}
await update();

for (const locale of ['ko', 'en']) {
  const en = locale === 'en';
  const prefix = en ? 'en/' : '';
  let html = await read(prefix + 'research.html');
  const title = en ? 'Official documentation' : '공식 문서';
  const entries = en
    ? [['about', 'App features'], ['help', 'Help and support'], ['policies', 'Terms and policies']]
    : [['about', '앱 기능 안내'], ['help', '사용 안내 및 지원'], ['policies', '약관 및 정책']];
  const links = entries.map(([slug, label]) => '<li><a class="story-link" data-app-info-path="/' + prefix + slug + '" href="https://naepopquiz.com/' + prefix + slug + '">' + label + '</a></li>').join('');
  const intro = en ? 'Product guides and policies for using Naepopquiz.' : '내팝퀴즈의 기능과 사용 방법, 서비스 이용에 필요한 정책을 확인하세요.';
  const main = '<main class="shell research-main"><header class="research-intro"><h1>' + title + '</h1><p>' + intro + '</p></header><section class="research-section"><ul class="research-papers">' + links + '<li><a class="story-link" href="/' + prefix + 'creators">' + (en ? 'Studio and creator guide' : '스튜디오·크리에이터 안내') + '</a></li></ul></section></main>';
  html = html.replace(/<main\b[\s\S]*?<\/main>/, main)
    .replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>')
    .replace(/(href="https:\/\/netmelonai.com\/(?:en\/)?)research"/g, '$1documents"')
    .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + intro + '">');
  await write(prefix + 'documents.html', html);
}
