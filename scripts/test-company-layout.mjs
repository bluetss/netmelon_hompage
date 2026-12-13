import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {composeCompanyPage, elements} from './company-layout.mjs';

const shell = body => '<html><head></head><body><header class="site-header"></header><main>' + body + '</main></body></html>';
test('composition preserves text, source scripts, anchors and form bindings', () => {
  const input = shell('<section id="first"><h1>Existing heading</h1><a class="story-link" href="/install">Install</a></section><section><form id="intake"><input name="email"><button class="button primary" type="submit">Send</button></form><script>const x="<section>";</script></section>');
  const result = composeCompanyPage(input, 'fixture.html');
  assert.equal(result.cards, 2);
  assert.match(result.html, /href="\/install" data-company-action="secondary"/);
  assert.match(result.html, /<button class="button primary" type="submit" data-company-action="primary">Send/);
  assert.ok(result.html.includes('<form id="intake"><input name="email">'));
  assert.ok(result.html.includes('<script>const x="<section>";</script>'));
  const text = value => value.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  assert.equal(text(result.html), text(input));
  assert.throws(() => composeCompanyPage(result.html, 'fixture.html'), /twice/);
});
test('quoted greater-than characters do not split original attributes', () => {
  const html = shell('<section title="A > B"><p>Original</p></section>');
  assert.ok(composeCompanyPage(html, 'fixture.html').html.includes('title="A > B" data-company-card'));
});
test('legal contact references remain text links in both document templates', () => {
  for (const content of ['<article class="company-privacy-document">','<article class="policy-content">']) {
    const result = composeCompanyPage(shell(content + '<a href="mailto:privacy@example.com">Contact</a></article>'), 'document.html');
    assert.ok(result.html.includes('<a href="mailto:privacy@example.com">Contact</a>'));
  }
});
test('transparent wrappers share one stack; nested article/form is not split', () => {
  assert.equal(composeCompanyPage(shell('<section class="story-scroll"><article><section>Nested</section></article><article>Next</article></section>'), 'company.html').cards, 2);
});
test('the old final spacer never becomes an empty content card', () => {
  const result = composeCompanyPage(shell('<section>Content</section><div class="story-end-spacer" aria-hidden="true"></div>'), 'company.html');
  assert.equal(result.cards, 1);
  assert.ok(result.html.includes('class="story-end-spacer" aria-hidden="true" hidden'));
});
test('hidden career states remain hidden and creator sidebar remains with its document', () => {
  assert.match(composeCompanyPage(shell('<section class="view" hidden>Detail</section>'), 'careers.html').html, /hidden data-company-card/);
  const input = shell('<div class="creator-layout"><aside>Menu</aside><article>Content</article></div>').replace('<main>', '<main class="creator-page">');
  const result = composeCompanyPage(input, 'creators.html');
  assert.equal(result.cards, 1);
  assert.ok(result.html.includes('<div class="company-card" data-company-card><div class="creator-layout">'));
});
test('all published HTML screens share the layout; verification files are excluded', async () => {
  const pages = JSON.parse(await readFile('dist/layout-manifest.json', 'utf8'));
  assert.ok(pages.length > 40);
  for (const page of pages) {
    if (/^(google|naver)/.test(page.route)) { assert.equal(page.cards, 0); continue; }
    assert.ok(page.cards > 0, page.route);
    const html = await readFile('dist/' + page.route, 'utf8');
    assert.equal((html.match(/data-company-layout/g) || []).length, 1, page.route);
    const cssPath = html.match(/<link rel="stylesheet" href="([^"]+)"/)?.[1];
    assert.ok(cssPath, page.route);
    assert.ok((await readFile('dist' + cssPath, 'utf8')).includes('--company-content-width'), page.route);
    let stackScripts = 0;
    for (const match of html.matchAll(/<script[^>]*src="([^"]+)"/g)) {
      if (match[1].startsWith('/assets/') && (await readFile('dist' + match[1], 'utf8')).includes('company-stack-ready')) stackScripts++;
    }
    assert.equal(stackScripts, 1, page.route);
    elements(html);
  }
});
