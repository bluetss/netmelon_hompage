import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFile} from 'node:fs/promises';
import {loadCompanyContracts,validateSchema,componentRole} from './company-contracts.mjs';
import {composeCompanyPage,elements,annotateDocumentContent} from './company-layout.mjs';
import {artifactPath} from './company-artifact-fixture.mjs';
const all=node=>[node,...node.children.flatMap(all)];
test('contract vocabulary rejects unknown keys, missing fields, unsupported rules and duplicate values',()=>{
  assert.throws(()=>validateSchema({extra:1},{type:'object',properties:{},additionalProperties:false}),/unknown/);
  assert.throws(()=>validateSchema({},{type:'object',required:['route']}),/missing route/);
  assert.throws(()=>validateSchema('x',{minimum:3}),/Unsupported/);
  assert.throws(()=>validateSchema(3,{type:'integer'}),/unsupported schema type/);
  assert.throws(()=>validateSchema(['x','x'],{type:'array',uniqueItems:true,items:{type:'string'}}),/duplicate/);
});
test('every declared source exists and English pages have Korean counterparts',async()=>{
  const {pages}=await loadCompanyContracts();
  assert.equal(pages.size,53);
  for(const prefix of ['', 'en/']) assert.equal(pages.get(prefix+'announcements/naepopquiz-launch.html').pageType,'document');
  for(const route of ['premium.html','en/premium.html'])assert.equal(pages.has(route),false);
  assert.equal(pages.get('careers.html').loading,'bounded-data-request');
  assert.equal(pages.get('en/careers.html').loading,'build-time');
});
test('page schema rejects missing source, invented layout and locale values',async()=>{
  const schema=JSON.parse(await readFile('contracts/company-pages.schema.json','utf8'));
  const original=JSON.parse(await readFile('contracts/company-pages.json','utf8'));
  for(const mutate of [p=>delete p.contentSource,p=>p.outerLayout='invented',p=>p.locale='unknown',p=>p.route='../private.html']) {
    const sample=structuredClone(original);mutate(sample.pages[0]);
    assert.throws(()=>validateSchema(sample,schema));
  }
});
test('semantic roles distinguish peer headings and nested item headings without rewriting content',()=>{
  const html='<html><head></head><body><header class="site-header"></header><main><section><h2>Section</h2><article class="info-card"><h2>Item</h2><p>Body</p></article><table><tr><td>Value</td></tr></table></section></main></body></html>';
  const input=all(elements(html));
  assert.deepEqual(input.filter(n=>n.tag==='h2').map(componentRole),['section-title','item-title']);
  const nested=all(elements('<article class="ir-card"><h1>Page heading</h1><h2>Item heading</h2></article>'));
  assert.deepEqual(nested.filter(n=>['h1','h2'].includes(n.tag)).map(componentRole),['section-title','item-title']);
  const result=composeCompanyPage(html,'sample.html',null,{pageType:'document',loading:'build-time',outerLayout:'document-card'});
  assert.equal(result.cards,1);
  assert.match(result.html,/data-company-type="document"/);
  assert.match(result.html,/data-company-component="item-title">Item/);
  const text=s=>s.replace(/<[^>]*>/g,'').trim();assert.equal(text(result.html),text(html));
});
test('career template and generated page share exactly one runtime; no hidden second implementation',async()=>{
  for(const file of ['careers.html','careers.template.html']) {
    const html=await readFile(file,'utf8');
    assert.equal(all(elements(html)).filter(n=>n.tag==='script'&&n.attrs.src==='/scripts/careers-ko.js').length,1);
    assert.ok(!html.includes('const CAREERS_COLLECTION'));
  }
  const runtime=await readFile('scripts/careers-ko.js','utf8');
  assert.match(runtime,/completeDataLoad\(false\)/);
  assert.match(runtime,/careers-skeleton/);
});
test('career counts describe only the visible roles, separating hiring, pool and profiles',async()=>{
  const source=await readFile('scripts/career-intake.js','utf8');
  for (const lang of ['ko','en']) {
    const window={};
    runInNewContext(source,{window,document:{documentElement:{lang}}});
    const {summary}=window.CompanyCareerIntake;
    const {jobs}=JSON.parse(await readFile('data/careers.'+lang+'.json','utf8'));
    const modes=jobs.map(job=>job.previewIntake).filter(Boolean);
    assert.equal(summary(modes),lang==='ko'?'채용 중 4개 · 인재풀 2개 · 포지션 소개 1개':'Hiring 4 · Talent pool 2 · Role overview 1');
    assert.equal(summary(['profile']),lang==='ko'?'포지션 소개 1개':'Role overview 1');
    assert.equal(summary(['pool']),lang==='ko'?'인재풀 1개':'Talent pool 1');
    assert.equal(summary([]),lang==='ko'?'포지션 0개':'0 positions');
    assert.equal(summary([null]),lang==='ko'?'포지션 1개':'1 position');
  }
});
test('creator guides keep the same destinations and distinguish discovery, sales and revenue sharing',async()=>{
  const ids=['discovery','content','how-it-works','announcements','management','challenges','ownership',
    'eligibility','application','business-model','payouts','support','faq','contact'];
  for(const prefix of ['', 'en/']) {
    const html=await readFile(prefix+'creators.html','utf8');
    const nodes=all(elements(html));
    const guide=nodes.find(n=>n.attrs?.class==='creator-document');
    const toc=nodes.find(n=>n.attrs?.class==='creator-contents');
    const sections=guide.children.filter(n=>n.tag==='section');
    assert.deepEqual(sections.slice(1).map(n=>n.attrs.id),ids);
    assert.deepEqual(all(toc).filter(n=>n.tag==='a').map(n=>n.attrs.href),ids.map(id=>'#'+id));
    const links=node=>all(node).filter(n=>n.tag==='a').map(n=>n.attrs.href);
    assert.deepEqual(links(nodes.find(n=>n.attrs?.class==='creator-index')),ids.map(id=>'#'+id));
    // One shared toolbar and one desktop list. No duplicated resource or section links in the article.
    const toolbar=nodes.find(n=>n.attrs?.class==='creator-tools');
    assert.deepEqual(links(toolbar),ids.map(id=>'#'+id));
    assert.deepEqual(links(guide).filter(h=>h.startsWith('#')),[]);
    for (const nav of [toolbar,toc]) {
      const groups=all(nav).filter(n=>n.attrs?.class==='creator-group');
      assert.deepEqual(groups.map(group=>links(group).length),[7,5,2]);
    }
    const search=all(toolbar).filter(n=>n.attrs?.type==='search');
    assert.equal(search.length,1);
    assert.equal(search[0].attrs['aria-label'],prefix?'Search':'검색');
    assert.equal(nodes.filter(n=>n.attrs?.id===search[0].attrs['aria-controls']).length,1);
    const disclosures=all(guide).filter(n=>n.tag==='details');
    assert.equal(disclosures.length,15);
    assert.equal(new Set(disclosures.map(n=>n.attrs.id)).size,disclosures.length);
    for(const d of disclosures) {
      assert.match(d.attrs.id,/^(content|management|support|faq)-answer-\d+$/);
      assert.equal(d.children[0].tag,'summary');
      assert.equal(d.children[1].tag,'p');
    }
    assert.doesNotMatch(html,/creator-quick|creator-related|creator-back/);
    for (const href of links(toolbar)) {
      const target=nodes.filter(n=>n.attrs?.id===href.slice(1));
      assert.equal(target.length,1,href);
      assert.equal(target[0].attrs.tabindex,'-1',href);
    }
    for (const section of sections.slice(1)) {
      assert.equal(section.children[0].tag,'h2');
      assert.equal(section.attrs['aria-labelledby'],section.children[0].attrs.id);
      if(section.attrs.id!=='faq') assert.doesNotMatch(html.slice(section.children[0].openEnd,section.children[0].endStart),/\?/);
    }
    const body=node=>html.slice(node.openEnd,node.endStart).replace(/<[^>]+>/g,' ');
    const text=id=>body(sections.find(n=>n.attrs.id===id));
    const intro=body(sections[0]);
    assert.match(intro,prefix?/new students/i:/새로운 고객/);
    assert.match(intro,prefix?/approved channels/i:/수익화 승인/);
    assert.match(intro,prefix?/eligible shadowing time/i:/유효 쉐도잉 시간/);
    assert.match(intro,prefix?/publish for free without applying/i:/신청하지 않아도.*무료로 게시/);
    const eligible=text('eligibility');
    assert.match(eligible,prefix?/only the owner of an active channel.*right to publish and earn/i:/현재 소유자만.*콘텐츠를 공개하고 수익을 받을 권리/);
    assert.match(eligible,prefix?/open countries.*individuals.*country of residence.*sole proprietors and companies.*country of registration.*nationality and language.*Payouts open separately/i:/개인은 실제 거주 국가.*개인사업자와 법인은 등록 국가.*접수 국가.*국적이나 사용 언어.*지급은 국가별로 별도/);
    assert.doesNotMatch(body(guide),/연습|학습|준비금|costs and reserves|proportion of all eligible|한국과 미국|일본과 태국|South Korea and the US|Japan and Thailand|\bpractice\b/i);
    assert.match(text('application'),prefix?/Channel management.*My channels.*web Studio.*countries currently open.*tax residence.*payout currency.*terms and privacy notice.*consent.*after applying.*secure form.*deadline.*business registration.*does not guarantee/i:/채널 관리.*웹 스튜디오.*내 채널.*현재 접수 중인 국가.*세무상 거주.*지급 통화.*약관과 개인정보 안내.*동의.*신청 후.*기한.*보안 양식.*사업자 등록.*보장되지는/);
    const minimum=prefix?/KRW 100,000 per payee.*carryovers, before taxes and fees.*carry over.*below the threshold/i:/수취인별.*이월액.*공제 전 10만 원 이상.*이월.*공제 후 10만 원보다 적을 수/;
    assert.match(text('payouts'),minimum);
    assert.doesNotMatch(text('faq'),minimum);
    assert.match(text('payouts'),prefix?/App Store.*Google Play.*refunds and costs.*KRW 100,000.*holds/i:/App Store.*Google Play.*환불과 비용.*10만 원.*보류/);
    assert.match(text('business-model'),prefix?/advertising revenue and Studio credit sales.*consent.*reapproval.*retroactively/i:/광고 수익과 스튜디오 크레딧 판매액.*동의.*재승인.*소급/);
    assert.match(text('support'),prefix?/before closing your account.*pending transfers.*report alone.*disputed amounts/i:/탈퇴 전.*송금 예정.*신고.*권리 분쟁/);
    assert.match(text('ownership'),prefix?/confirmed earnings.*previous payee.*new channel owner.*separately/i:/확정된 수익.*기존 수취인.*새 소유자.*별도로 신청/);
    assert.match(text('support'),prefix?/Creator earnings.*appeal instructions.*Never send ID documents or account numbers/i:/크리에이터 수익.*이의제기 절차.*신분증이나 계좌번호를 넣지/);
    assert.match(text('faq'),prefix?/AI.*rights.*refunds/i:/AI.*권리.*환불/);
    assert.ok(all(sections.find(n=>n.attrs.id==='faq')).filter(n=>n.tag==='details'&&n.children[0].tag==='summary').length===5);
    assert.doesNotMatch(body(guide),/\b(?:NPQ|ledger|thresholds? for fraud)\b|원장|부정 탐지|\d+\s*%|매월\s*\d+일/i);
    assert.match(text('discovery'),prefix?/search.*QR code/i:/검색.*QR 코드/);
    assert.match(text('content'),prefix?/YouTube.*books.*PDF.*own app.*other platforms/i:/유튜브.*책.*PDF.*직접 만든 앱.*다른 플랫폼/);
    assert.match(text('announcements'),prefix?/external site.*registration link/i:/외부 판매처.*신청 링크/);
    assert.match(text('business-model'),prefix?/paying members.*free promotional periods.*excluded/i:/유료 회원.*무료 프로모션.*제외/);
    assert.match(text('ownership'),prefix?/payment history.*challenge room permissions/i:/결제 내역.*챌린지룸 권한/);
    const buttons=all(guide).filter(n=>n.tag==='a' && n.attrs.class?.split(' ').includes('creator-button'));
    assert.equal(buttons.filter(n=>n.attrs.class.split(' ').includes('primary')).length,1);
    assert.deepEqual(buttons.map(n=>n.attrs.href),[
      'https://naepopquiz.com/'+prefix+'studio',
      'mailto:creator@netmelonai.com?subject=Creator%20partnership'
    ]);
    const resources=all(guide).filter(n=>n.attrs?.['data-app-info-path']);
    const destinations=new Map([
      ['/'+prefix+'community-guidelines',prefix?'Community guidelines':'커뮤니티 운영정책'],
      ['/'+prefix+'copyright',prefix?'Copyright policy':'저작권 정책'],
      ['/'+prefix+'support',prefix?'Contact support and check replies':'문의 접수 및 답변 확인']
    ]);
    assert.equal(resources.length,3);
    assert.deepEqual(new Set(resources.map(n=>n.attrs['data-app-info-path'])),new Set(destinations.keys()));
    for(const link of resources) {
      assert.equal(link.attrs.href,'https://naepopquiz.com'+link.attrs['data-app-info-path']);
      assert.equal(body(link).trim(),destinations.get(link.attrs['data-app-info-path']));
    }
    assert.deepEqual(links(guide).filter(href=>!href.startsWith('#')).sort(),
      [...buttons,...resources].map(n=>n.attrs.href).sort());
  }
});
test('composition contracts do not change query, identity, source body or form binding',()=>{
  const html='<html><head></head><body><header class="site-header"></header><main><section><form id="same"><input name="email"><a href="/careers?job_id=exact#detail">Exact</a></form><script>const raw="<h2>Do not annotate</h2>"</script></section></main></body></html>';
  const result=composeCompanyPage(html,'careers.html',null,{pageType:'careers',loading:'bounded-data-request',outerLayout:'section-stack'});
  assert.ok(result.html.includes('<form id="same"><input name="email">'));
  assert.ok(result.html.includes('href="/careers?job_id=exact#detail"'));
  assert.ok(result.html.includes('const raw="<h2>Do not annotate</h2>"'));
});
test('browser artifact fixture is confined to public company GET paths and local dist',()=>{
  assert.ok(artifactPath('https://company-dev.netmelonai.com/research').endsWith('/dist/research'));
  for(const url of ['https://netmelonai.com/research','https://company-dev.netmelonai.com/__/auth/handler','https://company-dev.netmelonai.com/%2e%2e%2fsecret','https://company-dev.netmelonai.com/%5csecret'])assert.throws(()=>artifactPath(url));
});
test('JSON document roles survive runtime replacement without changing publisher text or links',()=>{
  const body='<h1>Title</h1><section><h2 id="article-1">Clause</h2><p>Original <a href="privacy-contact.html">contact</a></p></section><h3>Details</h3>';
  const compiled=annotateDocumentContent(body);
  assert.equal(compiled.replace(/ data-company-component="[^"]+"/g,''),body);
  assert.equal(annotateDocumentContent(compiled),compiled);
  assert.match(compiled,/<h1 data-company-component="section-title">/);
  assert.match(compiled,/<h2 id="article-1" data-company-component="item-title">/);
  assert.match(compiled,/<h3 data-company-component="item-title">/);
});

test('inert layout seed preserves publisher text without creating executable markup',async()=>{
  const {serializeLayoutSeed}=await import('./company-layout.mjs');
  const value={title:'</script><script>alert(1)</script>',mission:'a < b & c',locale:'한국어'};
  const encoded=serializeLayoutSeed(value);
  assert.ok(!encoded.includes('<'));
  assert.deepEqual(JSON.parse(encoded),value);
});

test('field problems keep the same proposal destinations and observable outcomes in both languages',async()=>{
  const ko=JSON.parse(await readFile('data/company-open-problems.ko.json','utf8'));
  const en=JSON.parse(await readFile('data/company-open-problems.en.field.json','utf8'));
  assert.deepEqual(en.problems.map(p=>p.problemId),ko.problems.map(p=>p.problemId));
  for (const [prefix,source] of [['',ko],['en/',en]]) {
    const list=await readFile(prefix+'problems.html','utf8');
    for (const p of source.problems) {
      assert.ok(list.includes(p.title));
      const detail=await readFile(prefix+'problems/'+p.slug+'.html','utf8');
      assert.ok(detail.includes(p.successCriteria[0]));
      assert.ok(detail.includes('name="problemId" value="'+p.problemId+'"'));
    }
  }
});

test('launch coverage is a bilingual company release, separate from recruitment',async()=>{
  const slug='naepopquiz-launch';
  const snapshots=[];
  for(const lang of ['ko','en']){
    const prefix=lang==='ko'?'':'en/';
    const {announcements}=JSON.parse(await readFile('data/company-announcements.'+lang+'.json','utf8'));
    const entry=announcements.find(a=>a.slug===slug);
    const detail=await readFile(prefix+'announcements/'+slug+'.html','utf8');
    const article=detail.match(/<article class="announcement-detail" data-press-release>([\s\S]+?)<\/article>/)?.[1];
    assert.equal(entry.editorialFormat,'press-release');
    assert.equal(entry.announcementType,'administrative_notice');
    assert.ok(article?.includes(entry.title) && article.includes(entry.summary));
    assert.match(article,lang==='ko'?/2025년.*영단어 퀴즈[\s\S]*쉐도잉[\s\S]*스튜디오[\s\S]*훈련 에이전트/:/2025.*vocabulary quizzes[\s\S]*shadowing[\s\S]*Studio[\s\S]*training agent/);
    assert.doesNotMatch(article,/채용|모집|지원하기|\/careers|JobPosting|##|<form\b|시행일|Effective /i);
    assert.equal((article.match(/<h2\b/g)||[]).length,3);
    assert.ok(article.includes('href="'+entry.relatedRoutes[0]+'"'));
    const index=await readFile(prefix+'announcement.html','utf8');
    const list=index.match(/<ol class="announcement-list"[\s\S]*?<\/ol>/)[0];
    assert.ok(list.includes('announcements/'+slug+'.html'));
    assert.doesNotMatch(list,/채용|지원하기|\/careers|JobPosting/);
    assert.ok(!(await readFile(prefix+'careers.html','utf8')).includes(slug));
    snapshots.push([entry.entryId,entry.publishedAt]);
  }
  assert.deepEqual(snapshots[0],snapshots[1]);
});

test('announcement navigation keeps the section active and explicit Korean local to the article journey',async()=>{
  const shell=await readFile('scripts/site-shell.js','utf8');
  const origin='https://company-dev.netmelonai.com';
  for(const prefix of ['', '/en']) {
    const index=prefix+'/announcement';
    const detail=prefix+'/announcements/naepopquiz-launch';
    for(const [path,active] of [[index,'page'],[detail,'true'],[detail+'.html','true'],[index+'-archive',null]]) {
      const location=new URL(origin+path+(prefix?'':'?lang=ko'));
      const links=[detail+'?src=home#article',index,prefix+'/products/naepopquiz','mailto:netmelon@netmelonai.com',
        'https://example.org/announcement',index+'?lang=en'].map(href=>new URL(href,origin));
      const original=links.map(link=>link.href);
      const item={href:origin+index,addEventListener(){},classList:{toggle(key,value){this[key]=value;}},
        setAttribute(key,value){this[key]=value;},removeAttribute(key){delete this[key];}};
      const controls={'.site-header':{querySelector(){}},'.menu-toggle':{addEventListener(){}},
        '.site-nav':{addEventListener(){},querySelectorAll:()=>[item]}};
      const document={documentElement:{lang:prefix?'en':'ko'},fonts:{ready:{then(){}}},addEventListener(){},
        querySelector:selector=>controls[selector],querySelectorAll:selector=>selector.includes('#announcements')?links:[]};
      runInNewContext(shell,{document,window:{addEventListener(){}},URL,URLSearchParams,location,ResizeObserver:class{observe(){}}});
      assert.equal(item['aria-current']??null,active,path);
      assert.equal(item.classList['is-current'],!!active,path);
      assert.deepEqual(links.map(link=>link.href),original.map((href,i)=>{
        const expected=new URL(href);
        if(!prefix && active && i<3)expected.searchParams.set('lang','ko');
        return expected.href;
      }));
    }
  }
});
