import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderResearch,validateResearch} from './research-view.mjs';
import {contentRowBody} from './company-content-row.mjs';
import {elements,composeCompanyPage} from './company-layout.mjs';
const all=node=>[node,...node.children.flatMap(all)];
for(const locale of ['ko','en'])test('research '+locale+' retains all papers, conclusions and application links from the data source',async()=>{
 const data=JSON.parse(await readFile('data/company-research.'+locale+'.json','utf8'));const html=renderResearch(data);const nodes=all(elements(html));
 const actions=nodes.find(node=>node.attrs?.class==='research-actions');
 assert.equal(all(actions).filter(node=>'data-install-dock' in (node.attrs||{})).length,1);
 assert.equal(all(actions).filter(node=>node.tag==='a').length,0);
 assert.equal(data.categories.length,8);assert.equal(nodes.filter(n=>n.attrs?.['data-research-paper']).length,59);
 assert.equal(nodes.filter(n=>n.attrs?.['data-company-card']!==undefined).length,10);
 assert.equal(nodes.filter(n=>n.tag==='tr').length,67);
 for(const category of data.categories)for(const paper of category.papers){assert.ok(html.includes(paper.id));assert.ok(html.includes(paper.conclusion.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')));assert.ok(paper.application)}
 const source='<html><head></head><body><header class="site-header"></header><main class="research-main" data-research-composed="true">'+html+'</main></body></html>';
 const composed=composeCompanyPage(source,'research.html',null,{pageType:'document',loading:'build-time',outerLayout:'section-stack'});
 assert.equal(composed.cards,10);assert.equal(all(elements(composed.html)).filter(n=>n.attrs?.['data-company-card']!==undefined).length,10);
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
