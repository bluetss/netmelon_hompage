import {test} from 'node:test';
import assert from 'node:assert/strict';
import {composeCompanyPage,elements} from './company-layout.mjs';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {irLead,irRequest,irQuestionCards} from './ir-request.mjs';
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

test('IR has a single invitation and matching search and social previews', async () => {
  for (const [locale, path] of [['ko','ir.html'],['en','en/ir.html']]) {
    const html = await readFile(path,'utf8');
    assert.ok(html.includes(irRequest(locale) + '\n      ' + irQuestionCards(locale)));
    assert.equal(html.match(/id="ir-request-form"/g)?.length, 1);
    assert.equal(html.match(/class="ir-investor-brief"/g)?.length, 1);
    assert.deepEqual([...html.matchAll(/<dt lang="en">([^<]+)<\/dt>/g)].map(match => match[1]),
      ['Product', 'Differentiation', 'Business model', 'Market']);
    assert.ok(irRequest(locale).includes(locale === 'ko' ? '콘텐츠 발견·제작 후 즉시 훈련' : 'Instant Feed & Studio training'));
    assert.equal(irRequest(locale).match(/<dl class="ir-investor-brief">.*?<\/dl>/)[0].match(/<dd>/g).length,4);
    assert.equal(irRequest(locale).split('<div class="ir-request-panel">')[0].match(/<dl\b/g)?.length, 1);
    assert.ok(html.indexOf('class="ir-brief-headline"') > 0 && html.indexOf('class="ir-brief-headline"') < html.indexOf('<dl class="ir-investor-brief">'));
    assert.equal(html.match(/class="ir-slide ir-question-slide"/g)?.length, 8);
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    assert.equal(html.match(/class="ir-question" data-company-component="eyebrow"/g)?.length, 9);
    assert.equal(html.split('<body')[1].split(irLead[locale]).length, 2);
    assert.equal(html.split('<body')[0].split(irLead[locale]).length, 5);
    assert.doesNotMatch(html, /data-business|동의하고 확인 메일 받기|말하기 훈련의 시간과 비용|Making speaking training more efficient/);
  }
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
    assert.equal(email.attrs.placeholder, path.startsWith('en/') ? 'Email' : '이메일 주소');
    assert.equal(email.attrs['aria-label'],email.attrs.placeholder);
    assert.equal(form.attrs['aria-labelledby'], 'ir-title');
    assert.equal(nodes.filter(n => n.tag === 'p' && n.attrs.id === 'ir-title').length, 1);
    assert.equal(trap.attrs.tabindex, '-1');
    assert.ok(Object.hasOwn(trap.attrs,'hidden'));
    assert.equal(trap.attrs['aria-hidden'], 'true');
    assert.equal(fields.filter(n => n.tag === 'input' && !Object.hasOwn(n.attrs, 'hidden')).length, 1);
    assert.equal(action.tag, 'button');
    assert.equal(action.attrs.type, 'submit');
    assert.equal(action.attrs.value, 'agree');
    assert.equal(action.attrs['aria-describedby'], undefined);
    assert.equal(form.attrs['data-ir-contact-only'],'true');
    assert.ok(nodes.some(n=>n.tag==='dialog'&&n.attrs.id==='ir-consent-dialog'));
    const policy = nodes.find(n => n.attrs?.id === 'ir-consent').children.find(n => n.tag === 'a');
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
    assert.match(disclosure, english ? /form linked in the email.*phone number including country code/ : /메일의 회신 양식.*소속·직함, 국가번호를 포함한 전화번호/);
    assert.ok(!form.children.some(n => n.attrs?.name === 'investor_type'));
    const scripts = nodes.filter(n => n.tag === 'script' && n.attrs.src?.startsWith('/assets/site.'));
    const loaded = await Promise.all(scripts.map(n => readFile('dist' + n.attrs.src, 'utf8')));
    assert.equal(loaded.filter(s => s === script).length, 1, path);
    const reply = await readFile('scripts/ir-reply.js', 'utf8');
    assert.equal(loaded.filter(s => s === reply).length, 1, path);
    assert.ok(loaded.indexOf(reply)<loaded.indexOf(script), 'Handle the private link before the public form');
  }
});

async function intakeFixture(apiBase='https://intake.invalid', lang='ko',contactOnly=false,siteLanguage=lang) {
  const events = {}, calls = [];
  const email = {select(){this.selected=true;},value: 'investor@example.invalid', validity:{valid:true},
    addEventListener(name, listener){events[name]=listener;},
    setAttribute(name,value){this[name]=value;}, removeAttribute(name){delete this[name];},
    focus(){this.focused=true;}};
  const label = {textContent: contactOnly ? (lang==='ko'?'연락하기':'Contact') : '문의하기'};
  const submit = {dataset:{},value: 'agree', disabled: true, querySelector(){return label;}};
  const status = {id:'ir-request-status', replaceChildren(){this.textContent='';this.link=null;},
    focus(){this.focused=true;}, append(node){this.link=node;}};
  const lead = {dataset:{},textContent:irLead[lang],replaceChildren(child){this.firstElementChild=child;},setAttribute(name,value){this[name]=value;}};
  const grid = {replaceWith(node){this.replacement=node;}};
  const dialog={showModal(){this.open=true;},close(){this.open=false;},querySelector:selector=>({addEventListener:(_event,fn)=>{events[selector]=fn;}}),addEventListener(){}};
  const form = {
    dataset:{irContactOnly:contactOnly?'true':'false'},
    requestSubmit:submitter=>events.submit({preventDefault(){},submitter}),
    elements:{email,website:{value:''}},
    addEventListener(name, listener){events[name]=listener;},
    querySelector(selector){return selector === '.ir-form-grid' ? grid : submit;},
    reset(){email.value='';},
  };
  const replies = [];
  runInNewContext(await readFile('scripts/ir-intake.js','utf8'), {
    document:{documentElement:{lang,dataset:{siteLanguage}}, getElementById:id=>id==='ir-title'?lead:id==='ir-consent-dialog'?dialog:id=== 'ir-request-form'?form:status, createElement:()=>({append(link){this.link=link;}})},
    window:{__NPQ_IR_API_BASE__:apiBase}, location:{pathname:lang==='ko'?'/ir':'/en/ir'},
    crypto:{randomUUID:()=> 'example-key-'+calls.length}, navigator:{onLine:true}, AbortController, setTimeout, clearTimeout,
    fetch:async(url,opts)=>{
      calls.push({url, key:opts.headers['Idempotency-Key'], value:JSON.parse(opts.body)});
      const {status,body}=replies.shift();
      return {ok:status<300,status,json:async()=>body};
    }
  });
  return {submit, lead, status, email, grid, calls, replies, label, dialog, agree:()=>events['[data-ir-agree]'](), cancel:()=>events['[data-ir-cancel]'](), input:events.input, trap:form.elements.website,
    click:(submitter=submit)=>events.submit({preventDefault(){},submitter})};
}

test('IR rejects bot and invalid submissions locally and keeps the address for correction', async () => {
  const f=await intakeFixture();
  f.trap.value='bot';
  await f.click();
  assert.equal(f.calls.length,0);
  f.trap.value='';
  f.email.value='incomplete';
  await f.click();
  assert.equal(f.calls.length,0);
  assert.equal(f.email.focused,true);
  assert.equal(f.email.value,'incomplete');
  assert.equal(f.email['aria-invalid'],'true');
  assert.match(f.status.textContent,/이메일 주소/);
});

test('IR does not blame the address for an obsolete intake schema or other request rejection', async () => {
  const legacy = ['investorType','name','ndaPreference','organization','phone','requestNote','requestedMaterial','title']
    .map(field=>({type:'missing',loc:[field],input:'private-data'}));
  for (const lang of ['ko','en']) {
    const f=await intakeFixture(undefined,lang);
    for (const [status,body] of [[422,legacy],[400,{error:'consent is required'}],[413,null],[422,{}],
      [422,[...legacy,{type:'value_error',loc:['email']}]], [422,[{type:'missing',loc:['email']}]]]) {
      f.replies.push({status,body});
      await f.click();
      assert.equal(f.email.value,'investor@example.invalid');
      assert.equal(f.email['aria-invalid'],undefined);
      assert.equal(f.status.className,'ir-status error');
      assert.match(f.status.textContent,lang==='ko'?/다시 시도/:/try again later/);
      assert.doesNotMatch(f.status.textContent,/이메일 주소|email address|private-data|consent is required/i);
      assert.match(f.status.link.href,/^mailto:/);
      assert.equal(f.submit.disabled,false);
      assert.equal(f.grid.inert,false);
    }
    assert.ok(f.calls.every(c=>c.key===f.calls[0].key));
    assert.deepEqual(Object.keys(f.calls[0].value).sort(),['consent','email','landingPath','locale','sourcePage','website']);
    f.replies.push({status:200,body:{leadId:'one',receiptDelivery:'sent',userEmailSent:true}});
    await f.click();
    assert.equal(f.calls.at(-1).key,f.calls[0].key);
    assert.ok(f.grid.hidden);
    assert.equal(f.status.className,'ir-status success');
  }
});

test('IR focuses the preserved email only for an explicit address error, then accepts a correction', async () => {
  for (const lang of ['ko','en']) {
    const f=await intakeFixture(undefined,lang);
    const body=lang==='ko'?[{type:'value_error',loc:['email']}]
      :{detail:[{type:'string_too_long',loc:['body','email']}]};
    f.replies.push({status:422,body});
    await f.click();
    assert.equal(f.email['aria-invalid'],'true');
    assert.equal(f.email['aria-describedby'],f.status.id);
    assert.equal(f.email.focused,true);
    assert.ok(!f.status.focused && !f.status.link);
    assert.equal(f.email.value,'investor@example.invalid');
    assert.match(f.status.textContent,lang==='ko'?/이메일 주소/:/email address/);
    f.email.value='updated@example.invalid';
    f.input();
    assert.equal(f.email['aria-invalid'],undefined);
    assert.equal(f.status.textContent,'');
    f.replies.push({status:200,body:{leadId:'two',receiptDelivery:'sent',userEmailSent:true}});
    await f.click();
    assert.notEqual(f.calls[0].key,f.calls[1].key);
    assert.equal(f.status.className,'ir-status success');
  }
});

test('offline IR fallback replaces the whole entry with a live email link', async () => {
  const f=await intakeFixture('');
  assert.match(f.grid.replacement.href,/^mailto:netmelon@netmelonai\.com\?subject=/);
  assert.equal(f.grid.replacement.textContent,'이메일로 문의하기');
  await f.click();
  assert.equal(f.calls.length,0);
});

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
  assert.equal(f.status.textContent,'확인 메일을 보냈습니다. 메일함을 확인해 주세요.');
  assert.doesNotMatch(f.status.textContent,/example\.invalid|서명|직함/);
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

test('IR status waits for a verified reply and ignores an unrelated tab or an early link preview', async () => {
  const {webcrypto}=await import('node:crypto');
  const storage=new Map(), calls=[], grid={}, title={}, lead={};
  const status={
    replaceChildren(node){this.pill=node;}, setAttribute(){}, removeAttribute(){},
    append(node){this.recovery=node;},
  };
  const panel={querySelector(selector){return {
    '.ir-contact-title, h1':title,'.ir-subtitle':lead,'#ir-request-form':{querySelector:()=>grid},
  }[selector];}};
  const win=Object.assign(new EventTarget(),{__NPQ_IR_API_BASE__:'https://intake.invalid'});
  const doc=Object.assign(new EventTarget(),{
    documentElement:{lang:'ko'},hidden:false,createElement:()=>new EventTarget(),
    getElementById:id=>id==='ir-request'?{querySelector:selector=>selector==='.ir-request-panel'?panel:null}:status,
  });
  const channels=[];
  class Channel extends EventTarget {
    constructor(name){super();this.name=name;channels.push(this);}
    close(){this.closed=true;}
  }
  const ctx={
    document:doc,window:win,history:{},location:{pathname:'/ir',hash:''},
    sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    BroadcastChannel:Channel,crypto:webcrypto,TextEncoder,AbortController,setTimeout,clearTimeout,
    fetch:(url,opts)=>new Promise(resolve=>calls.push({url,opts,answer:state=>resolve({ok:true,json:async()=>({state})})})),
  };
  runInNewContext(await readFile('scripts/ir-reply.js','utf8'),ctx);
  const id='ir_'+'3'.repeat(40);
  const callStarted=new Promise(resolve=>{
    const request=ctx.fetch;
    ctx.fetch=(url,opts)=>{const promise=request(url,opts);resolve();return promise;};
  });
  win.netmelonIrConfirmed(id,'c'.repeat(36),true);
  await callStarted;
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  assert.equal(grid.hidden,true);
  assert.equal(title.textContent,'확인 메일을 보냈습니다.');
  assert.equal(lead.textContent,'메일함을 확인해 주세요.');
  assert.equal(status.pill.textContent,'회신 대기 중');
  assert.equal(calls[0].url,'/ir/progress');
  const payload=JSON.parse(calls[0].opts.body);
  assert.equal(payload.watch,true);
  assert.match(payload.proof,/^[0-9a-f]{64}$/);
  assert.equal(payload.leadId,id);
  assert.doesNotMatch(storage.get('netmelon.ir.pending'),/@|c{36}|reply=/);
  const channel=channels[0];
  assert.ok(channel.name.endsWith(id));
  channel.dispatchEvent(new MessageEvent('message',{data:'opened'}));
  calls[0].answer('waiting');
  await settle();
  assert.equal(calls.length,1,'timeout cannot start another watch');
  channel.dispatchEvent(new MessageEvent('message',{data:'submitted'}));
  assert.equal(calls.length,2);
  assert.equal(JSON.parse(calls[1].opts.body).watch,false);
  assert.equal(status.pill.textContent,'회신 대기 중','message cannot make a success');
  calls[1].answer('received');
  await settle();
  assert.doesNotMatch(title.textContent,/완료/);
  win.dispatchEvent(new Event('blur'));
  win.dispatchEvent(new Event('focus'));
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(calls.length,3);
  calls[2].answer('completed');
  await settle();
  assert.equal(title.textContent,'투자 문의가 완료되었습니다.');
  assert.equal(status.pill.textContent,'회신 완료');
  assert.equal(storage.size,0);
  assert.ok(channel.closed);
  win.dispatchEvent(new Event('focus'));
  assert.equal(calls.length,3);
});

test('IR company Hosting forwards only reply status to the existing core',async()=>{
  const config=JSON.parse(await readFile('firebase.json','utf8'));
  const hosts=[config.hosting].flat();
  const routes=hosts.flatMap(host=>host.rewrites||[]).filter(rule=>rule.source.startsWith('/ir/'));
  assert.deepEqual(routes.map(r=>r.source),['/ir/progress']);
  assert.equal(routes[0].run.serviceId,'naepopquiz-flask-server-dev');
  assert.equal(routes[0].run.region,'us-central1');
});

test('IR reconciles a lost response once with the original key and no resend flag',async()=>{
  const f=await intakeFixture();
  f.replies.push({status:502,body:null},{status:200,body:{leadId:'one',receiptDelivery:'sent',userEmailSent:true}});
  await f.click();
  assert.equal(f.calls.length,2);
  assert.equal(f.calls[0].key,f.calls[1].key);
  assert.deepEqual(f.calls[0].value,f.calls[1].value);
  assert.equal(f.status.className,'ir-status success');
  assert.ok(f.grid.hidden);
});

test('IR contact waits for consent, cancellation preserves email, then completes without reply tracking',async()=>{
 const f=await intakeFixture('https://intake.invalid','ko',true);
 await f.click();
 assert(f.dialog.open);
 assert.equal(f.calls.length,0);
 f.cancel();
 assert(!f.dialog.open&&f.email.value);
 await f.click();
 f.replies.push({status:200,body:{leadId:'one',receiptDelivery:'sent',userEmailSent:true}});
 await f.agree();
 assert.equal(f.calls.length,1);
 assert(f.calls[0].value.contactOnly&&f.calls[0].value.consent);
 assert.equal(f.lead.firstElementChild.textContent,'메일이 접수되었습니다. 메일을 확인해 주세요.');
 assert.equal(f.lead['aria-live'],'polite');
 assert.ok(!f.status.textContent);
 assert(!f.grid.hidden&&!f.submit.hidden);
 assert.equal(f.submit.dataset.state,'success');
 assert.equal(f.label.textContent,'접수 성공');
 assert(f.email.readOnly&&f.submit.disabled);
});
test('Public contact validation, pending, duplicate and failure replace the invitation in both languages',async()=>{
 for(const lang of ['ko','en']){
   const ko=lang==='ko';
   for(const [status,body,re] of [
     [200,{alreadyReceived:true},ko?/이미 접수/:/already been received/],
     [202,{receiptDelivery:'pending'},ko?/잠시 후/:/in a moment/],
     [429,{retryAfterSeconds:60},ko?/1분/:/1 min/],
     [403,{},ko?/온라인 접수/:/temporarily unavailable/],
     [400,{},ko?/다시 시도/:/try again later/],
   ]){
     const f=await intakeFixture('https://intake.invalid',lang,true);
     f.email.value='invalid';
     await f.click();
     assert.equal(f.email['aria-describedby'],'ir-title');
     assert.match(f.lead.firstElementChild.textContent,ko?/이메일 주소를 확인/:/check your email address/);
     f.email.value='test@example.invalid';f.input();
     assert.equal(f.lead.firstElementChild.textContent,irLead[lang]);
     await f.click();f.replies.push({status,body});
     const sent=f.agree();
     assert.match(f.lead.firstElementChild.textContent,ko?/보내고/:/Sending/);
     await sent;
     assert.match(f.lead.firstElementChild.textContent,re);
     assert.ok(!f.status.textContent&&!f.status.link);
     if(status>=400)assert.match(f.lead.firstElementChild.link.href,/^mailto:/);
   }
 }
});
test('IR duplicate contact stops without claiming another email was sent',async()=>{
 const f=await intakeFixture('https://intake.invalid','ko',true);
 await f.click();
 f.replies.push({status:200,body:{alreadyReceived:true,userEmailSent:false}});
 await f.agree();
 assert.equal(f.lead.firstElementChild.textContent,'이미 접수된 메일입니다. 다른 이메일로 접수해주세요.');
 assert.ok(!f.status.textContent);
 assert(!f.grid.hidden&&!f.submit.hidden);
 assert.equal(f.submit.dataset.state,'idle');
 assert.equal(f.label.textContent,'연락하기');
 assert(!f.email.readOnly && f.submit.disabled && !f.grid.inert);
 const original=f.email.value;
 f.email.value="new@example.invalid";f.input();
 assert(!f.submit.disabled);
 f.email.value=original;f.input();
 assert(f.submit.disabled);
 assert.match(f.lead.firstElementChild.textContent,/다른 이메일/);
 f.email.value=f.email.value.toUpperCase();
 f.input();
 await f.click();
 assert(f.submit.disabled && !f.dialog.open);
 assert.equal(f.calls.length,1);
 f.email.value='another@example.invalid';
 f.input();
 assert(!f.submit.disabled);
 assert.equal(f.lead.firstElementChild.textContent,irLead.ko);
 await f.click();
 assert(f.dialog.open);
 assert.equal(f.calls.length,1);
 f.replies.push({status:200,body:{leadId:'two',receiptDelivery:'sent',userEmailSent:true}});
 await f.agree();
 assert.equal(f.calls.length,2);
 assert.equal(f.calls[1].value.email,'another@example.invalid');
 assert.notEqual(f.calls[0].key,f.calls[1].key);
 assert.equal(f.submit.dataset.state,'success');
});

test('IR ordinary navigation clears a stale email-entry flag without changing unrelated history',async()=>{
 const history={state:{irReply:true,keep:'existing'},replaceState(value,_title,path){this.state=value;this.path=path;}};
 const window=Object.assign(new EventTarget(),{});
 runInNewContext(await readFile('scripts/ir-reply.js','utf8'),{
   history,window,location:{pathname:'/ir',search:'?lang=ko',hash:''},
   document:{getElementById:()=>({querySelector:()=>({})}),documentElement:{lang:'ko'}},
   sessionStorage:{getItem:()=>null},
 });
 assert.equal(history.state.irReply,false);
 assert.equal(history.state.keep,'existing');
 assert.equal(history.path,'/ir?lang=ko');
 assert.equal(typeof window.netmelonIrConfirmed,'function');
});

test('Email link waits for server validation before constructing any reply fields',async()=>{
 const source=await readFile('scripts/ir-reply.js','utf8');
 for (const state of ['expired','completed','received','unexpected','waiting']) {
   let release, markup='';

   const input={addEventListener(){}};
   const form={elements:{region:{...input},phone:input,affiliation:input},querySelector:()=>({}),addEventListener(){}};
   const panel={replaceChildren(){markup='';},append(){},querySelector:q=>q==='form'?form:{setAttribute(){},focus(){},addEventListener(){}},
     set innerHTML(value){markup=value;}};
   const card={classList:{add(){}},scrollIntoView(){},querySelector:s=>s==='.ir-request-panel'?panel:null};
   const el=()=>({setAttribute(){},addEventListener(){},append(){}});
   const document={getElementById:()=>card,documentElement:{lang:'ko',dataset:{}},
     querySelector:()=>null,querySelectorAll:()=>[],createElement:el};
   const window=Object.assign(new EventTarget(),{libphonenumber:{getCountries:()=>[]},__NPQ_IR_API_BASE__:'https://example.invalid'});
   runInNewContext(source,{document,window,navigator:{language:"ko-KR"},history:{replaceState(){}},
     location:{hash:'#reply='+'a'.repeat(70),pathname:'/ir',search:''},atob,AbortController,setTimeout,clearTimeout,
     fetch:(_url,options)=>{assert.deepEqual(Object.keys(JSON.parse(options.body)),['token']);
       return new Promise(resolve=>{release=resolve;});}});
   assert.doesNotMatch(markup,/<form/);
   release({ok:state!=='expired',status:state==='expired'?410:200,json:async()=>({state})});
   await new Promise(resolve=>setImmediate(resolve));
   assert.equal(markup.includes('id="ir-reply-form"'),state==='waiting',state);
 }
});

test('IR reply asks for three required contact inputs and uses explicit consent on submission',async()=>{
 const reply=await readFile('scripts/ir-reply.js','utf8');
 const form=reply.split('id="ir-reply-form"')[1].split('</form>')[0];
 assert.deepEqual([...form.matchAll(/<input name="(\w+)"[^>]* required/g)].map(m=>m[1]),['name','affiliation','phone']);
 assert.match(form,/<select name="region"/);
 assert.doesNotMatch(form,/<textarea|type="checkbox"|requested_material|investor_type/);
 assert.match(form,/동의하고 보내기/);
 assert.match(form,/Agree and send/);
});


test('All published IR languages reach the request independently of the route',async()=>{
 const {translationPreferences:tags}=JSON.parse(await readFile('data/voice-schedule.json','utf8'));
 const catalog=Object.fromEntries(tags.filter(t=>!['ko','en'].includes(t)).map(t=>[t,'/locales/'+t]));
 const source=languageBootstrap("<script data-locales='"+JSON.stringify(catalog)+"'></script>").match(/<script>([\s\S]*?)<\/script>/)[1];
 for(const tag of tags){
   const route=tag==='ko'?'ko':'en',dataset={};
   const location=new URL('https://company-dev.netmelonai.com'+(route==='en'?'/en':'')+'/ir?lang='+tag);
   runInNewContext(source,{URL,location,document:{documentElement:{dataset}},window:{},fetch:async()=>({ok:true,json:async()=>({})}),navigator:{languages:['de']},localStorage:{getItem:()=>null}});
   assert.equal(dataset.siteLanguage,tag);
   const f=await intakeFixture('https://intake.invalid',route,true,dataset.siteLanguage);
   await f.click();
   f.replies.push({status:200,body:{alreadyReceived:true}});
   await f.agree();
   assert.equal(f.calls[0].value.locale,route);
   assert.equal(f.calls[0].value.mailLocale??route,tag);
 }
});
