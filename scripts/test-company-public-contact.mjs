import {test} from 'node:test';
import assert from 'node:assert/strict';
import {composeCompanyPage,elements} from './company-layout.mjs';
import {readFile} from 'node:fs/promises';
const shell=body=>'<html><head></head><body><header class="site-header"></header><main><section>'+body+'</section></main><footer><a href="mailto:contact@example.invalid">Contact</a></footer></body></html>';
const walk=node=>[node,...node.children.flatMap(walk)];
test('public contact opt-out preserves exact address, subject, text and form bindings without wrapping raw scripts',()=>{
  const anchor='<a class="story-link" href="mailto:creator@example.invalid?subject=Creator%20partnership">Discuss</a>';
  const raw='<script>const raw="<a href=\"mailto:ignored@example.invalid\">ignored</a>";</script>';
  const original=shell(anchor+'<form id="same"><input name="email"></form>'+raw);
  const result=composeCompanyPage(original,'example.html');
  assert.ok(result.html.includes('<!--email_off--><a class="story-link" href="mailto:creator@example.invalid?subject=Creator%20partnership" data-company-action="secondary">Discuss</a><!--/email_off-->'));
  assert.ok(result.html.includes('<!--email_off--><a href="mailto:contact@example.invalid">Contact</a><!--/email_off-->'));
  assert.ok(result.html.includes('<form id="same"><input name="email"></form>'));
  assert.ok(result.html.includes(raw));
  assert.equal((result.html.match(/<!--email_off-->/g)||[]).length,2);
  assert.throws(()=>composeCompanyPage(result.html,'example.html'),/twice/);
});
test('every published mailto anchor has exactly scoped edge opt-out markers',async()=>{
  const pages=JSON.parse(await readFile('dist/layout-manifest.json','utf8'));
  let count=0;
  for(const page of pages.filter(p=>p.cards>0)) {
    const html=await readFile('dist/'+page.route,'utf8');
    for(const node of walk(elements(html)).filter(n=>n.tag==='a'&&n.attrs.href?.startsWith('mailto:'))) {
      assert.equal(html.slice(node.start-16,node.start),'<!--email_off-->',page.route);
      assert.equal(html.slice(node.end,node.end+17),'<!--/email_off-->',page.route);
      count++;
    }
  }
  assert.ok(count>0,'public page body contact links must remain covered');
  for(const page of pages.filter(p=>p.cards>0)) {
    const html=await readFile('dist/'+page.route,'utf8');
    const footer=html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer,page.route+' footer missing');
    assert.ok(!/href="(?:mailto:|tel:)/.test(footer),page.route+' footer contact must be removed');
  }
});
test('adjacent contact anchors close one opt-out before opening the next',()=>{
  const first='<a href="mailto:first@example.invalid">First</a>';
  const second='<a href="mailto:second@example.invalid">Second</a>';
  const result=composeCompanyPage(shell(first+second),'example.html');
  assert.ok(result.html.includes('First</a><!--/email_off--><!--email_off--><a href="mailto:second@example.invalid"'));
});

test('Korean and English IR forms share the short intake and material choices', async () => {
  const script = await readFile('scripts/ir-intake.js', 'utf8');
  for (const path of ['ir.html', 'en/ir.html']) {
    const html = await readFile('dist/' + path, 'utf8');
    const nodes = walk(elements(html));
    const form = nodes.find(n => n.tag === 'form' && n.attrs.id === 'ir-request-form');
    assert.equal(form.attrs.method, 'post');
    const fields = walk(form).filter(n => n.attrs.name);
    assert.deepEqual(fields.filter(n => n.attrs.name === 'requested_material').map(n => n.attrs.value),
      ['IR Deck', 'Financial Model', 'IR Deck + Financial Model']);
    assert.deepEqual([...new Set(fields.filter(n => Object.hasOwn(n.attrs, 'required')).map(n => n.attrs.name))],
      ['requested_material', 'name', 'email', 'investor_type', 'consent']);
    const scripts = nodes.filter(n => n.tag === 'script' && n.attrs.src?.startsWith('/assets/site.'));
    const loaded = await Promise.all(scripts.map(n => readFile('dist' + n.attrs.src, 'utf8')));
    assert.equal(loaded.filter(s => s === script).length, 1, path);
  }
});
