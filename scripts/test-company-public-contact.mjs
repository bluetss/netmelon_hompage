import {test} from 'node:test';
import assert from 'node:assert/strict';
import {composeCompanyPage,elements} from './company-layout.mjs';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {languageBootstrap} from './build-site-locales.mjs';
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

test('Korean and English IR forms request only an email and bind consent to the submit action', async () => {
  const script = await readFile('scripts/ir-intake.js', 'utf8');
  for (const path of ['ir.html', 'en/ir.html']) {
    const html = await readFile('dist/' + path, 'utf8');
    const nodes = walk(elements(html));
    const form = nodes.find(n => n.tag === 'form' && n.attrs.id === 'ir-request-form');
    assert.equal(form.attrs.method, 'post');
    const fields = walk(form).filter(n => n.attrs.name);
    assert.deepEqual(fields.map(n => n.attrs.name), ['email', 'website', 'consent']);
    const [email, trap, action] = fields;
    assert.equal(email.attrs.type, 'email');
    assert.equal(email.attrs.autocomplete, 'email');
    assert.ok(Object.hasOwn(email.attrs, 'required'));
    assert.equal(trap.attrs.tabindex, '-1');
    assert.equal(action.tag, 'button');
    assert.equal(action.attrs.type, 'submit');
    assert.equal(action.attrs.value, 'agree');
    assert.equal(action.attrs['aria-describedby'], 'ir-consent');
    const policy = walk(form).find(n => n.attrs.id === 'ir-consent').children.find(n => n.tag === 'a');
    const english = path.startsWith('en/');
    assert.equal(policy.attrs.href, english ? '/en/company-privacy' : '/company-privacy?lang=ko');
    assert.equal(policy.attrs.target, '_blank');
    assert.equal(policy.attrs.rel, 'noopener');
    const bootstrap = languageBootstrap('<script data-locales=\'{}\'></script>').match(/<script>([\s\S]*?)<\/script>/)[1];
    for (const saved of [null, english ? 'ko' : 'en']) {
      const href = new URL(policy.attrs.href, 'https://company-dev.netmelonai.com').href;
      runInNewContext(bootstrap, {
        URL, location: {href, pathname:new URL(href).pathname, replace:()=>assert.fail('IR privacy changed language')},
        navigator:{languages:[english ? 'ko-KR' : 'en-US']}, localStorage:{getItem:()=>saved},
        document:{documentElement:{dataset:{}}}
      });
    }
    assert.doesNotMatch(html + script, /IR_CEO_CONTACT_EMAIL|requestedMaterial|financialModelLink|deckLink/);
    const disclosure = await readFile('dist/' + path.replace('ir.html','company-privacy.html'),'utf8');
    assert.match(disclosure, path.startsWith('en/') ? /When you reply/ : /확인 메일에 답장/);
    assert.doesNotMatch(disclosure, /투자 주체 유형|investor type, requested materials/);
    const scripts = nodes.filter(n => n.tag === 'script' && n.attrs.src?.startsWith('/assets/site.'));
    const loaded = await Promise.all(scripts.map(n => readFile('dist' + n.attrs.src, 'utf8')));
    assert.equal(loaded.filter(s => s === script).length, 1, path);
  }
});

async function intakeFixture() {
  const events = {}, calls = [];
  const email = {value: 'investor@example.invalid', validity:{valid:true},
    addEventListener(name, listener){events[name]=listener;}, removeAttribute(){}};
  const label = {textContent: '동의하고 확인 메일 받기'};
  const submit = {value: 'agree', disabled: true, querySelector(){return label;}};
  const status = {replaceChildren(){this.textContent='';}, focus(){}, append(){}};
  const grid = {};
  const form = {
    elements:{email,website:{value:''}},
    addEventListener(name, listener){events[name]=listener;},
    querySelector(selector){return selector === '.ir-form-grid' ? grid : submit;},
    reset(){email.value='';},
  };
  const replies = [];
  runInNewContext(await readFile('scripts/ir-intake.js','utf8'), {
    document:{documentElement:{lang:'ko'}, getElementById:id=>id=== 'ir-request-form'?form:status, createElement:()=>({})},
    window:{__NPQ_IR_API_BASE__:'https://intake.invalid'}, location:{pathname:'/ir'},
    crypto:{randomUUID:()=> 'example-key'}, navigator:{onLine:true}, AbortController, setTimeout, clearTimeout,
    fetch:async(url,opts)=>{
      calls.push({url, key:opts.headers['Idempotency-Key'], value:JSON.parse(opts.body)});
      const {status,body}=replies.shift();
      return {ok:status<300,status,json:async()=>body};
    }
  });
  return {submit, status, email, grid, calls, replies, label,
    click:(submitter=submit)=>events.submit({preventDefault(){},submitter})};
}

test('IR keeps one consented request and limits a retry to a definitive failure', async () => {
  const f=await intakeFixture();
  await f.click(null);
  assert.equal(f.calls.length,0);
  f.replies.push({status:503,body:{leadId:'one',receiptDelivery:'failed',retryAllowed:true}});
  const active=f.click();
  await f.click();
  await active;
  assert.equal(f.calls.length,1);
  assert.equal(f.calls[0].url,'https://intake.invalid/ir/requests');
  assert.equal(f.email.value,'investor@example.invalid');
  assert.equal(f.calls[0].value.consent,true);
  assert.equal(f.calls[0].value.retryFailed,undefined);
  f.replies.push({status:200,body:{leadId:'one',receiptDelivery:'sent',userEmailSent:true}});
  await f.click();
  await f.click();
  assert.equal(f.calls.length,2);
  assert.equal(f.calls[0].key,f.calls[1].key);
  assert.equal(f.calls[1].value.retryFailed,true);
  assert.ok(f.grid.hidden && f.submit.hidden);
  assert.match(f.status.textContent,/답장/);
});

test('IR never treats pending, unknown or exhausted mail as success',async()=>{
  const f=await intakeFixture();
  for(const delivery of ['pending','unknown','failed']) {
    f.replies.push({status:delivery==='pending'?202:503,body:{
      leadId:'one',receiptDelivery:delivery,retryAllowed:false,userEmailSent:false}});
    await f.click();
    assert.ok(!f.grid.hidden && !f.submit.hidden);
    assert.equal(f.email.value,'investor@example.invalid');
    assert.equal(f.status.className,delivery==='pending'?'ir-status':'ir-status error');
    if(delivery!=='failed')assert.equal(f.label.textContent,'발송 상태 확인');
  }
  assert.ok(f.submit.disabled);
  assert.ok(f.calls.every(c=>c.value.retryFailed===undefined && c.key===f.calls[0].key));
});
