import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderResearch,validateResearch} from './research-view.mjs';
import {contentRowBody} from './company-content-row.mjs';
import {elements,composeCompanyPage} from './company-layout.mjs';
const all=node=>[node,...node.children.flatMap(all)];
for(const locale of ['ko','en'])test('research '+locale+' retains all papers, conclusions and application links from the data source',async()=>{
 const data=JSON.parse(await readFile('data/company-research.'+locale+'.json','utf8'));const html=renderResearch(data);const nodes=all(elements(html));
 const links=nodes.filter(n=>n.tag==='a'&&n.attrs.href?.startsWith('#'));
 assert.deepEqual(links.map(n=>n.attrs.href),data.categories.map(c=>'#'+c.id));
 assert.equal(nodes.filter(n=>n.attrs?.class==='paper-use').length,62);
 assert.equal(data.categories.length,8);assert.equal(nodes.filter(n=>n.attrs?.['data-research-paper']).length,62);
 assert.equal(nodes.filter(n=>n.attrs?.['data-company-card']!==undefined).length,1);
 assert.equal(nodes.filter(n=>n.tag==='table').length,0);
 for(const category of data.categories)for(const paper of category.papers){assert.ok(html.includes(paper.id));assert.ok(html.includes(paper.conclusion.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')));assert.ok(paper.application)}
 const source='<html><head></head><body><header class="site-header"></header><main class="research-main" data-research-composed="true">'+html+'</main></body></html>';
 const composed=composeCompanyPage(source,'research.html',null,{pageType:'document',loading:'build-time',outerLayout:'section-stack'});
 assert.equal(composed.cards,1);assert.equal(all(elements(composed.html)).filter(n=>n.attrs?.['data-company-card']!==undefined).length,1);
 assert.ok(!html.includes(String.fromCharCode(92)+'n'));
});
test('research text is escaped and unsafe bibliography links are rejected',async()=>{
 const data=JSON.parse(await readFile('data/company-research.ko.json','utf8'));data.title='<img src=x onerror=alert(1)>';data.categories[0].papers[0].conclusion='a < b & "quoted"';
 const html=renderResearch(data);assert.ok(!html.includes('<img'));assert.ok(html.includes('&lt;img'));assert.ok(html.includes('a &lt; b &amp; &quot;quoted&quot;'));
 data.categories[0].papers[0].url='javascript:alert(1)';assert.throws(()=>validateResearch(data));
});
test('shared list title and metadata never turn CMS copy into markup',()=>{
 const html=contentRowBody({title:'<script>x</script>',description:'<b>body</b>',meta:['<img>'],href:'https://doi.org/example'});
 assert.ok(!html.includes('<script>'));assert.ok(html.includes('company-row-main'));assert.ok(html.includes('company-row-description'));assert.ok(html.includes('company-row-meta'));
 assert.throws(()=>contentRowBody({title:'x',href:'javascript:alert(1)'}));
});

test('rehearsal reading preserves pinned editions and avoids duplicate CMS citations',async()=>{
 const data=JSON.parse(await readFile('data/company-research.ko.json','utf8'));
 const original=JSON.stringify(data);
 const url='https://pubmed.ncbi.nlm.nih.gov/11716055/';
 assert.ok(renderResearch(data).includes(url));
 assert.ok(!renderResearch(data,{includeRehearsal:false}).includes(url));
 assert.equal(JSON.stringify(data),original);
 data.categories.find(c=>c.id==='speech').papers.push({
  id:'cms-movement',title:'대화와 움직임',url,conclusion:'연구 요약',application:'대화 연습',
 });
 const html=renderResearch(data);
 assert.ok(html.includes('cms-movement'));
 assert.ok(!html.includes('actor-dialogue-movement'));
});

test('Korean app descriptions use training terms without changing the CMS record or findings',async()=>{
 const data=JSON.parse(await readFile('data/company-research.ko.json','utf8'));
 const snapshot=JSON.stringify(data);
 for(const includeRehearsal of [true,false]){
  const html=renderResearch(data,{includeRehearsal});
  const uses=[...html.matchAll(/<p class="paper-use">([^\n]+?)<\/p>/g)].map(match=>match[1]);
  assert.ok(uses.length>0);
  assert.ok(uses.every(text=>!text.includes('학습')));
  assert.match(uses.join(' '),/훈련 에이전트/);
  assert.match(uses.join(' '),/훈련 기록 기반 복습 일정/);
  assert.match(html,/학습자가 제2언어로/);
 }
 assert.equal(JSON.stringify(data),snapshot);
});

test('published research and earlier editions render the apostrophe once without interpreting HTML',async()=>{
 const title="Improving Students' Learning With Effective Learning Techniques";
 const doi='https://doi.org/10.1177/1529100612453266';
 for(const locale of ['ko','en']){
  const data=JSON.parse(await readFile('data/company-research.'+locale+'.json','utf8'));
  const paper=data.categories.flatMap(c=>c.papers).find(p=>p.url===doi);
  assert.ok(paper);
  assert.equal(paper.title,title);
  const staticPage=await readFile(locale==='ko'?'research.html':'en/research.html','utf8');
  assert.ok(staticPage.includes('<a href="'+doi+'">'+title.replace("'",'&#39;')+'</a>'));
  for(const apostrophe of ["'",'&#x27;','&#39;','&apos;']){
   paper.title=title.replace("'",apostrophe);
   const before=structuredClone(data);
   const html=renderResearch(data,{includeRehearsal:apostrophe==="'"});
   assert.ok(html.includes('<a href="'+doi+'">'+title.replace("'",'&#39;')+'</a>'),locale+' '+apostrophe);
   assert.deepEqual(data,before);
  }
  paper.title='Students&#x27; <em>work</em> &lt;script&gt; & "quotes"';
  assert.ok(renderResearch(data).includes('Students&#39; &lt;em&gt;work&lt;/em&gt; &amp;lt;script&amp;gt; &amp; &quot;quotes&quot;'));
 }
});

test('each website locale uses the visible plain-text paper title as its translation key',async()=>{
 const title="Improving Students' Learning With Effective Learning Techniques";
 const languages=JSON.parse(await readFile('data/voice-schedule.json','utf8')).translationPreferences;
 const english=JSON.parse(await readFile('data/site-locales/en.json','utf8'));
 assert.ok(english.includes(title));
 assert.ok(!english.includes(title.replace("'",'&#x27;')));
 for(const language of languages.filter(lang=>lang!=='ko'&&lang!=='en')){
  const messages=JSON.parse(await readFile('data/site-locales/'+language+'.json','utf8'));
  assert.ok(messages[title]?.trim(),language);
  assert.doesNotMatch(messages[title],/&#|x27|27x;|&apos;/i,language);
 }
});
