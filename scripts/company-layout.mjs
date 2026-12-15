import {careerCards} from './career-cards.mjs';
import {componentRole} from './company-contracts.mjs';
/** Build-time composition. Keep source text, form bindings and raw scripts intact. */
const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));

export function elements(html) {
  const root = {tag: '#document', children: []};
  const stack = [root];
  const pattern = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?[a-z](?:[^>"']|"[^"]*"|'[^']*')*>/gi;
  for (const match of html.matchAll(pattern)) {
    const token = match[0];
    if (token.startsWith('<!--')) continue;
    const tag = token.match(/^<\/?([\w-]+)/)?.[1].toLowerCase();
    if (token.startsWith('</')) {
      const node = stack.at(-1);
      if (node.tag !== tag) throw Error(`Unbalanced ${tag} after ${node.tag}`);
      node.endStart = match.index;
      node.end = match.index + token.length;
      stack.pop();
      continue;
    }
    const opening = token.match(/^<(?:[^>"']|"[^"]*"|'[^']*')*>/)[0];
    const attrs = Object.fromEntries([...opening.matchAll(/\s([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
      .map(m => [m[1], m[2] ?? m[3] ?? m[4] ?? '']));
    const node = {tag, attrs, children: [], parent: stack.at(-1), start: match.index,
      openEnd: match.index + opening.length, end: match.index + token.length};
    node.parent.children.push(node);
    if (!VOID.has(tag) && !['script', 'style'].includes(tag) && !opening.endsWith('/>')) stack.push(node);
  }
  if (stack.length !== 1) throw Error(`Unclosed ${stack.at(-1).tag}`);
  return root;
}

const has = (node, name) => (node.attrs?.class || '').split(/\s+/).includes(name);
const descendants = node => node.children.flatMap(child => [child, ...descendants(child)]);

/** The JSON-backed legal renderer consumes the same roles as static documents.
 * Preserve the publisher's body, IDs, links and locale keys; only add view roles. */
export function annotateDocumentContent(content) {
  const open='<article class="policy-content">';
  let wrapped=open+content+'</article>';
  const edits=[];
  for(const node of descendants(elements(wrapped))) {
    const role=componentRole(node);
    if(role&&!('data-company-component' in node.attrs))edits.push({pos:node.openEnd-1,value:` data-company-component="${role}"`});
  }
  for(const {pos,value} of edits.sort((a,b)=>b.pos-a.pos))wrapped=wrapped.slice(0,pos)+value+wrapped.slice(pos);
  return wrapped.slice(open.length,-'</article>'.length);
}

export function canonicalizeLocalLinks(html, route='index.html', publishedFiles) {
  const edits=[];
  for (const node of descendants(elements(html))) {
    const href=node.attrs?.href;
    if(node.tag!=='a'||!href||/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)||/(?:auth|oauth|callback|signin|login)(?:[./_-]|$)/i.test(href))continue;
    const resolved = publishedFiles ? new URL(href,'https://company.invalid/'+route).pathname : null;
    if(publishedFiles&&!publishedFiles.has(resolved.slice(1)))continue;
    const [,pathname,suffix]=href.match(/^([^?#]*)([\s\S]*)$/);
    if(!pathname.endsWith('.html'))continue;
    const target=resolved||pathname;
    const clean=(target==='index.html'||target.endsWith('/index.html')) ? (target.slice(0,-10)||'./') : target.replace(/\.html$/, '');
    const token=html.slice(node.start,node.openEnd).match(/\bhref=(["'])(.*?)\1/s);
    if(!token)continue;
    const pos=node.start+token.index+6;
    edits.push({pos,end:pos+token[2].length,value:clean+suffix});
  }
  for(const edit of edits.sort((a,b)=>b.pos-a.pos))html=html.slice(0,edit.pos)+edit.value+html.slice(edit.end);
  return html;
}

export function composeCompanyPage(html, route, publishedFiles, contract) {
  if (/^(google|naver)[\w-]+\.html$/.test(route)) return {html, route, cards: 0, excluded: 'verification-file'};
  if (!html.includes('class="site-header"')) throw Error(`Company shell missing: ${route}`);
  if (html.includes('data-company-layout')) throw Error(`Layout composed twice: ${route}`);
  html = canonicalizeLocalLinks(html, route, publishedFiles);
  if(route==='careers.html'||route==='en/careers.html'){
    const list=descendants(elements(html)).find(node=>node.attrs.id==='list-view');
    if(list)html=careerCards(html,list,route.startsWith('en/'));
  }
  const tree = elements(html);
  const all = descendants(tree);
  const main = all.find(n => n.tag === 'main');
  if (!main) throw Error(`Missing main: ${route}`);
  const body = all.find(n => n.tag === 'body');
  const head = all.find(n => n.tag === 'head');
  const legalDocument = has(main, 'legal-page') || all.some(n => has(n, 'policy-content') || has(n, 'company-privacy-document'));
  const edits = [];
  const add = (pos, value) => edits.push({pos, value, sequence:edits.length});
  const attr = (node, value) => add(node.openEnd - 1, ' ' + value);
  // The shared final hold replaces the former Company-only empty spacer.
  for (const node of all.filter(n => has(n, 'story-end-spacer'))) attr(node, 'hidden');
  attr(body, 'data-company-page');
  attr(main, 'data-company-layout' + (contract ? ` data-company-type="${contract.pageType}" data-company-loading="${contract.loading}"` : ''));
  let cards = [];
  // Only transparent page containers are expanded; nested articles and forms stay intact.
  const select = parent => parent.children.flatMap(n =>
    has(n, 'story-scroll') || has(n, 'ir-flow') || n.attrs.id==='list-view' ? select(n) : [n]);
  const children = select(main).filter(n => !['script', 'style'].includes(n.tag) && !has(n, 'story-end-spacer'));
  const whole = contract ? contract.outerLayout === 'document-card' : has(main, 'creator-page') || has(main, 'legal-page') || has(main, 'install-page') ||
    children.some(n => !['section', 'article', 'header', 'div'].includes(n.tag));
  if(has(main,'research-main') && main.attrs['data-research-composed']==='true') {
    cards=children;
    if(!cards.length||cards.some(card=>!('data-company-card' in card.attrs)))throw Error('Research card composition missing');
  } else if (whole) {
    add(main.openEnd, '<div class="company-card" data-company-card>');
    add(main.endStart, '</div>');
    cards = [main];
  } else {
    cards = children;
    // A document introduction belongs with its first chapter, not an otherwise empty viewport.
    if (cards[0]?.tag === 'header' && cards[1]?.tag === 'section') {
      add(cards[0].start, '<div class="company-card" data-company-card>');
      add(cards[1].end, '</div>');
      for (const node of cards.slice(2)) attr(node, 'data-company-card');
      cards = [cards[0], ...cards.slice(2)];
    } else for (const node of cards) attr(node, 'data-company-card');
  }
  if (!cards.length) throw Error(`No content cards: ${route}`);
  for (const node of all) {
    // Keep intended public contact links usable without the CDN's JS decoder.
    // These are Cloudflare's documented opt-out markers, scoped to the anchor.
    if(node.tag==='a'&&node.attrs.href?.startsWith('mailto:')) {
      add(node.start,'<!--email_off-->');
      add(node.end,'<!--/email_off-->');
    }
    const role=componentRole(node);
    if(role && !('data-company-component' in node.attrs)) attr(node, `data-company-component="${role}"`);
    if (node.tag !== 'a' && node.tag !== 'button') continue;
    const classes = (node.attrs.class || '').split(/\s+/);
    const action = classes.some(c => ['story-link', 'creator-button', 'apply-button', 'button',
      'problem-detail-link', 'problem-career-link', 'problem-intake-submit', 'back-link',
      'install-dialog-back', 'download-toggle', 'problem-interest', 'problems-hero-jump'].includes(c)) ||
      (node.tag === 'a' && node.attrs.href?.startsWith('mailto:') &&
        descendants(main).includes(node) && !legalDocument);
    if (!action) continue;
    const primary = classes.some(c => ['primary', 'apply-button', 'problem-intake-submit',
      'product-install-action', 'product-studio-action', 'download-toggle', 'problem-interest'].includes(c));
    if (!('data-company-action' in node.attrs)) attr(node, `data-company-action="${primary ? 'primary' : 'secondary'}"`);
  }
  add(head.endStart, '<link rel="stylesheet" href="/styles/company-layout.css">\n');
  if (!html.includes('src="/scripts/card-stack.js"')) add(body.endStart, '<script src="/scripts/card-stack.js" defer></script>');
  for (const {pos, value} of edits.sort((a, b) => b.pos - a.pos || b.sequence - a.sequence)) html = html.slice(0, pos) + value + html.slice(pos);
  return {html, route, cards: cards.length};
}

/** Reuse the current source shell for the two historical standalone utility screens. */
export function composeUtilityShell(html, reference) {
  if (html.includes('class="site-header"')) return html;
  const header = reference.match(/<header class="site-header"[\s\S]*?<\/header>/)?.[0];
  const footer = reference.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)?.[0];
  if (!header || !footer) throw Error('Company shell missing');
  html = html.replace(/<style>[\s\S]*?<\/style>/g, '');
  if (html.includes('<header id="site-header">')) {
    html = html.replace(/<header id="site-header">[\s\S]*?<\/header>/, header)
      .replace('<div class="policy-container">', '<main class="legal-page">')
      .replace(/(<\/article>)\s*<\/div>/, '$1</main>')
      .replace(/<footer>[\s\S]*?<\/footer>/, footer)
      .replace(/\s*window.addEventListener\('scroll', \(\) => \{[\s\S]*?\}\);/, '')
      .replace("document.getElementById('company-name').innerText = translations[lang]['company-name'];", '');
  } else {
    html = html.replace('<body>', '<body>' + header).replace('</main>', '</main>' + footer);
  }
  html = html.replace('</head>', '<link rel="stylesheet" href="/styles/company.css"><link rel="stylesheet" href="/styles/legal-documents.css"></head>');
  if (!html.includes('src="/scripts/site-shell.js"')) html = html.replace('</body>', '<script src="/scripts/site-shell.js" defer></script></body>');
  return html;
}

export function composeNotFound(reference, english = false) {
  const main = descendants(elements(reference)).find(n => n.tag === 'main');
  if (!main) throw Error('Company page template missing');
  const title = english ? 'Page not found' : '페이지를 찾을 수 없습니다';
  const label = english ? 'Go to homepage' : '홈으로 가기';
  let html = reference.slice(0, main.start) + '<main><section><h1>' + title + '</h1><p><a class="story-link" href="' + (english ? '/en/' : '/') + '">' + label + '</a></p></section></main>' + reference.slice(main.end);
  return html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + title + ' | Netmelon</title>')
    .replace(/(<a class="lang-link" href=")[^"]+/, '$1' + (english ? '/404' : '/en/404'))
    .replace(/<link rel="(?:canonical|alternate)"[^>]*>/g, '')
    .replace(/<dialog class="install-dialog"[\s\S]*?<\/dialog>/g, '')
    .replace(/<script src="\/scripts\/install-dialog.js"[^>]*><\/script>/g, '');
}

/** JSON inside an inert script must round-trip even publisher text containing </script>. */
export function serializeLayoutSeed(value) {
  return JSON.stringify(value).replace(/</g, () => String.fromCharCode(92) + 'u003c');
}
