import {readFile, writeFile, readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFile(path.join(root, file), 'utf8');
const write = (file, html) => writeFile(path.join(root, file), html);
const start = '<!-- COMPANY_RESEARCH_PROBLEMS_START -->';
const end = '<!-- COMPANY_RESEARCH_PROBLEMS_END -->';

for (const locale of ['ko', 'en']) {
  const en = locale === 'en';
  const prefix = en ? 'en/' : '';
  const researchFile = prefix + 'research.html';
  const problems = await read(prefix + 'problems.html');
  const opening = problems.indexOf('<section class="problems-collection"');
  let depth = 0, finish = -1;
  for (const tag of problems.slice(opening).matchAll(/<\/?section\b[^>]*>/g)) {
    depth += tag[0].startsWith('</') ? -1 : 1;
    if (depth === 0) { finish = opening + tag.index + tag[0].length; break; }
  }
  const collection = opening >= 0 && finish > opening ? problems.slice(opening, finish) : null;
  if (!collection) throw Error('Published problem list missing');
  let research = await read(researchFile);
  research = research.replace(new RegExp(start + '[\\s\\S]*?' + end, 'g'), '');
  if (!research.includes('styles/problems.css')) {
    research = research.replace('</head>', '<link rel="stylesheet" href="/styles/problems.css">\n</head>');
  }
  const normalizedCollection = collection
    .replace(/href="(?:\.\.\/)?problems\//g, 'href="/' + prefix + 'problems/')
    .replace(/id="([^"]+)"/g, 'id="challenge-$1"')
    .replace(/aria-labelledby="([^"]+)"/g, 'aria-labelledby="challenge-$1"')
    .replace(/href="#([^"]+)"/g, 'href="#challenge-$1"');
  research = research.replace('</main>', `${start}
    <section class="research-section" aria-labelledby="company-challenges-title">
      <h2 id="company-challenges-title">${en ? 'Challenges we are working on' : '우리가 풀고 있는 문제'}</h2>
      ${normalizedCollection}
    </section>
    ${end}</main>`);
  research = research.replace(/<title>[^<]*<\/title>/,
    '<title>' + (en ? 'Research and challenges' : '연구와 과제') + '</title>');
  if (!research.includes('scripts/problem-intake.js')) {
    research = research.replace('</body>', '<script src="/scripts/problem-intake.js" defer></script>\n</body>');
  }
  await write(researchFile, research);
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
    html = html.replace(/<a\b[^>]*href="\/(?:en\/)?research"[^>]*>[^<]*<\/a>\s*<a\b[^>]*href="\/(?:en\/)?problems"[^>]*>[^<]*<\/a>/g,
      en
        ? '<a href="/en/research">Research and challenges</a>\n<a href="/en#official-documents">Documentation</a>'
        : '<a href="/research">연구와 과제</a>\n<a href="/#official-documents">공식 문서</a>');
    if (['index.html','index.template.html','en/index.html'].includes(file)) {
      const marker = '<!-- COMPANY_DOCUMENTATION -->';
      html = html.replace(/<!-- COMPANY_DOCUMENTATION --><section\b[\s\S]*?<\/section>/g, '');
      if (!html.includes(marker)) {
        const docs = `${marker}<section class="story-section magnetic-section app-panel" id="official-documents" aria-labelledby="official-documents-title">
          <div class="story-content">
            <h2 id="official-documents-title">${en ? 'Official documentation' : '공식 문서'}</h2>
            <p>${en ? 'Find product information, help, and the policies for using Naepopquiz.' : '내팝퀴즈의 제품 안내와 사용 방법, 서비스 이용에 필요한 정책을 확인하세요.'}</p>
            <a class="story-link" href="https://naepopquiz.com/${en ? 'en/' : ''}about">${en ? 'App features' : '앱 기능 안내'}</a>
            <a class="story-link" href="https://naepopquiz.com/${en ? 'en/' : ''}help">${en ? 'Help and support' : '사용 안내 및 지원'}</a>
            <a class="story-link" href="https://naepopquiz.com/${en ? 'en/' : ''}policies">${en ? 'Terms and policies' : '약관 및 정책'}</a>
            <a class="story-link" href="/${en ? 'en/' : ''}creators">${en ? 'Studio and creator guide' : '스튜디오·크리에이터 안내'}</a>
          </div>
        </section>`;
        const spacer = '<div class="story-end-spacer"';
        if (!html.includes(spacer)) throw Error('Home story container missing');
        html = html.replace(spacer, docs + '\n' + spacer);
      }
    }
    if (file.endsWith('announcements/naepopquiz-product-documentation.html') &&
        !html.includes('data-announcement-resources')) {
      const links = en
        ? '<nav data-announcement-resources aria-label="Product resources"><a href="/en#naepopquiz-app">Products</a> · <a href="/en#official-documents">Documentation</a> · <a href="/en/research">Research and challenges</a></nav>'
        : '<nav data-announcement-resources aria-label="제품 안내"><a href="/#naepopquiz-app">제품소개</a> · <a href="/#official-documents">공식 문서</a> · <a href="/research">연구와 과제</a></nav>';
      html = html.replace('</main>', links + '</main>');
    }
    html = html.replace(/class="story-link" href="https:\/\/naepopquiz.com\/((?:en\/)?(?:about|help|policies))"/g,
      'class="story-link" data-app-info-path="/$1" href="https://naepopquiz.com/$1"');
    await write(file, html.replace(/^[ \t]+$/gm, ''));
  }
}
await update();
