import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, mkdtemp, rm, readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {runInNewContext} from 'node:vm';
import {irRequest} from './ir-request.mjs';
import {publishLanguages} from './build-site-locales.mjs';

const origin='https://company-dev.netmelonai.com';
const route=tag=>tag==='ko'?'/creators':'/en/creators';
async function guidePage(from, {title='',published='',messages}={}) {
  const script=await readFile('scripts/site-locales.js','utf8');
  const location=new URL(origin+route(from)+(messages?'?lang=ja':'')+'#business-model');
  const choices=new Map();
  const link={href:origin+route(from==='ko'?'en':'ko'),before(){},replaceWith(){}};
  const titleText={nodeType:3,data:title};
  const nodes={
    'a.lang-link':link,
    'meta[property="og:title"]':{content:published},
    title:{nodeType:1,childNodes:[titleText],closest(){},matches(){},getAttribute(){}}
  };
  const document={
    currentScript:{dataset:{locales:JSON.stringify({ja:'/locales/ja.json'})}},
    documentElement:{lang:from,dataset:{}},body:{append(){}},
    get title(){return titleText.data;},set title(value){titleText.data=value;},
    querySelector:selector=>nodes[selector],querySelectorAll:()=>[],getElementById(){},dispatchEvent(){},
    createElement:()=>({
      dataset:{},append(){},setAttribute(){},
      addEventListener(type,callback){
        if(type==='click'&&this.dataset.language)choices.set(this.dataset.language,callback);
      }
    })
  };
  const window={siteLanguageReady:Promise.resolve(messages)};
  await runInNewContext(script,{URL,location,document,Intl,window,Event,
    Node:{TEXT_NODE:3,ELEMENT_NODE:1},MutationObserver:class{observe(){}}
  });
  return {location,choices,document};
}

test('language changes keep the guide section selected after the page opened',async()=>{
  for(const [from,to] of [['ko','en'],['en','ko'],['en','ja']]){
    const {location,choices}=await guidePage(from);
    let destination;
    location.assign=url=>{destination=new URL(url);};
    for (const hash of ['#ownership','#support-answer-2']) {
      location.hash=hash;
      choices.get(to)();
      assert.equal(destination.href,origin+route(to)+'?lang='+to+hash);
    }
  }
});

test('the translated title keeps browser labels and leaves unrelated titles alone',async()=>{
  const published='Naepopquiz for creators';
  const messages={[published]:'クリエイターのためのNaepopquiz'};
  for (const prefix of ['', '[Work] ']) {
    const {document}=await guidePage('en',{title:prefix+published,published,messages});
    assert.equal(document.title,prefix+messages[published]);
  }
  const {document}=await guidePage('en',{title:'Another page',published,messages});
  assert.equal(document.title,'Another page');
});

async function creatorMessages(){
  const html=await readFile('en/creators.html','utf8');
  const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
  const guide=html.match(/<div class="creator-layout">([\s\S]+?)<\/aside>/)?.[1];
  assert.ok(title&&guide);
  const strings=[title,...guide.split(/<[^>]+>/),...[...guide.matchAll(/(?:aria-label|placeholder)="([^"]+)"/g)].map(m=>m[1])];
  const messages=strings.map(text=>text.trim().replace(/\s+/g,' ')
    .replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&')).filter(Boolean);
  return [...new Set(messages)];
}

test('creator guide text and menu labels have source keys for every published language',async()=>{
  const catalog=new Set(JSON.parse(await readFile('data/site-locales/en.json','utf8')));
  assert.deepEqual((await creatorMessages()).filter(message=>!catalog.has(message)),[]);
});

test('each app meaning language has a complete, addressable website catalog', async t => {
  const dir = await mkdtemp(path.join(tmpdir(),'company-languages-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const {translationPreferences} = JSON.parse(await readFile('data/voice-schedule.json','utf8'));
  const sources = JSON.parse(await readFile('data/site-locales/en.json','utf8'));
  const assets = await publishLanguages(process.cwd(),dir);
  const catalog = JSON.parse(assets.slice(assets.indexOf('{'),assets.lastIndexOf('}')+1));
  const ir = [...irRequest('en').split('<div class="ir-request-panel">')[1].split('<dialog')[0].matchAll(/>([^<>]+)</gu)].map(match=>match[1].trim()).filter(Boolean);
  assert.equal(ir.length,2, 'IR lead and contact action before the separate consent dialog');
  assert.ok(!sources.some(key=>/Making speaking training more efficient|Our growth strategy combines/.test(key)));
  const guide = await creatorMessages();
  const threshold = guide.find(key=>key.includes('KRW 100,000'));
  assert.ok(threshold?.includes('before taxes and fees'), 'Use the confirmed balance before deductions');
  const guidance = guide.filter(key=>/^(Only the owner of|Check the list of open countries|Choose your channel in|Select your country and payee|Review the monetization terms|After applying, verify|If required consent|Confirmed earnings stay|A report alone|There is no fixed rate|Before closing your account|We confirm Premium payments|Only eligible training during)/.test(key));
  assert.equal(guidance.length,13);
  assert.ok(!sources.some(key=>/The current policy covers applications from|Your available balance must reach KRW|costs and reserves|proportion of (?:all )?eligible|partnership email below to ask about channel monetization/i.test(key)));
  assert.deepEqual(['ko','en',...Object.keys(catalog)].sort(),translationPreferences.toSorted());
  assert.equal(new Set(translationPreferences).size,76);
  assert.equal((await readdir(path.join(dir,'locales'))).length,74);
  for (const [tag,asset] of Object.entries(catalog)) {
    const messages = JSON.parse(await readFile(path.join(dir,asset),'utf8'));
    assert.deepEqual(Object.keys(messages).sort(),sources.toSorted(),tag);
    for (const key of [...ir,'Email']) {
      assert.ok(messages[key]?.trim(),tag+' missing IR '+key);
      if (key !== 'Email' && key !== 'Contact' && key !== 'Contact us' && key !== 'Privacy Policy') {
        assert.notEqual(messages[key],key,tag+' untranslated IR '+key);
      }
    }
    const minimum = messages[threshold];
    assert.match(minimum,/KRW|ウォン|韩元|韓元|韓圜/u,tag+' payout currency');
    assert.equal(minimum.replace(/\D/g,''),'100000',tag+' payout threshold');
    assert.notEqual(minimum,threshold,tag+' translated payout help');
    for (const key of guidance) assert.notEqual(messages[key],key,tag+' translated creator guidance');
    for (const key of ['Copyright policy', 'Community guidelines']) {
      assert.doesNotMatch(messages[key], /[（(].+[）)]$/u, tag+' outdated language qualifier on '+key);
    }
    for (const key of guide) {
      const copy = messages[key];
      assert.doesNotMatch(copy, /\bNPQ\b|[<>]|&#\d+;|\SName$/u, tag+' '+key);
      if (key.includes('Naepopquiz')) assert.ok(copy.includes('Naepopquiz'),tag+' '+key);
    }
    for(const key of ['About','Products','Research','Careers','Creators','Company announcements','Open problems','Get the app','Language','My thoughts into words.']) {
      assert.ok(messages[key]?.trim(),tag+' '+key);
    }
    assert.notEqual(messages['Open problems'],'Open problems',tag);
    assert.notEqual(messages['Company announcements'],'Company announcements',tag);
  }
});

test('first visit follows browser preference with supported locale matching',async()=>{
 const {resolveSiteLanguage:resolve,languageBootstrap}=await import('./build-site-locales.mjs');
 const tags=['ko','en','ja','zh-Hans','zh-Hant','nb','fil'];
 for(const [input,want]of [
  [['ko-KR'],'ko'],[['xx-XX','ja-JP'],'ja'],[['zh-TW'],'zh-Hant'],
  [['zh-CN'],'zh-Hans'],[['zh-Hant-HK'],'zh-Hant'],[['no-NO'],'nb'],
  [['tl-PH'],'fil'],[['xx-XX'],'en'],[['en','ko-KR'],'en']
 ])assert.equal(resolve(tags,input),want);
 const script=languageBootstrap('<script data-locales=\x27{"ja":"/locales/ja.json"}\x27></script>');
 const source=script.match(/<script>([\s\S]*)<\/script>/)[1];
 assert.doesNotThrow(()=>new Function(source));
});
