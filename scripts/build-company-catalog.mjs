// Explicit, local-only build. Never included in the Hosting source file list.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {composeCompanyPage} from './company-layout.mjs';
const fixture=JSON.parse(await readFile('fixtures/company/states.json','utf8'));
await mkdir('dist/__design',{recursive:true});
const sheets=[];
for(const route of ['company','research','careers']) {
  const html=await readFile(`dist/${route}.html`,'utf8');
  sheets.push(html.match(/<link rel="stylesheet" href="[^"]+">/)[0]);
}
await writeFile('dist/__design/card-stack.js',await readFile('scripts/card-stack.js'));
for(const [locale,t] of Object.entries(fixture.locales)) {
  const skeleton=Array.from({length:3},()=>'<div class="job-row job-skeleton"><div class="job-main"><span class="skeleton-line title"></span><span class="skeleton-line"></span><span class="skeleton-line meta"></span></div></div>').join('');
  const states=fixture.states.map(state=>`<section data-fixture-state="${state}"><h2>${state}</h2><div aria-busy="${state==='loading'}">${state==='loading'?`<div aria-hidden="true">${skeleton}</div>`:state==='success'?`<a class="job-row" href="#end"><h3>${t.item}</h3><p class="job-mission">${t.body}</p></a>`:state==='cancelled'?'':`<p role="status">${t[state]}</p>`}</div></section>`).join('');
  const html=`<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>${t.title}</title><link rel="stylesheet" href="/styles/company.css"><link rel="stylesheet" href="/styles/research.css"><link rel="stylesheet" href="/styles/careers.css"><script src="/scripts/theme.js"></script></head><body><header class="site-header"><a href="#end">${t.title}</a></header><main><section><h1>${t.title}</h1><div class="company-core-value-grid">${Array.from({length:5},(_,i)=>`<article class="company-core-value-card"><h3>${i+1}. ${t.item}</h3><p>${t.body}</p></article>`).join('')}</div></section><section><h2>${t.title}</h2><ol class="research-papers"><li class="research-paper"><h3>${t.item}</h3><p class="research-meta">2026 · metadata</p><p class="research-summary">${t.body}</p><a href="#end">${fixture.longUrl}</a></li></ol><table><thead><tr><th>${t.title}</th><th>${t.title}</th></tr></thead><tbody><tr><td>${t.item}</td><td>${t.body}</td></tr></tbody></table><div class="product-entry-buttons"><a class="story-link primary" href="#end">${t.title}</a><button class="button" disabled>${t.title}</button></div><form><label>${t.title}<input name="sample" required></label><label>${t.title}<textarea name="draft"></textarea></label></form></section>${states}</main><footer class="site-footer" id="end">${t.title}</footer></body></html>`;
  const composed=composeCompanyPage(html,`__design/${locale}.html`).html
    .replace(/<link rel="stylesheet" href="\/styles\/[^\"]+">/g,'')
    .replace('<script src="/scripts/theme.js"></script>','')
    .replace('</head>',sheets.join('')+'</head>')
    .replace('/scripts/card-stack.js','/__design/card-stack.js');
  await writeFile(`dist/__design/${locale}.html`,composed);
}
console.log('Local-only component catalog: /__design/ko and /__design/en');
