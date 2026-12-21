import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, mkdtemp, rm, readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {publishLanguages} from './build-site-locales.mjs';

test('each app meaning language has a complete, addressable website catalog', async t => {
  const dir = await mkdtemp(path.join(tmpdir(),'company-languages-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const {translationPreferences} = JSON.parse(await readFile('data/voice-schedule.json','utf8'));
  const sources = JSON.parse(await readFile('data/site-locales/en.json','utf8'));
  const assets = await publishLanguages(process.cwd(),dir);
  const catalog = JSON.parse(assets.slice(assets.indexOf('{'),assets.lastIndexOf('}')+1));
  assert.deepEqual(['ko','en',...Object.keys(catalog)].sort(),translationPreferences.toSorted());
  assert.equal(new Set(translationPreferences).size,76);
  assert.equal((await readdir(path.join(dir,'locales'))).length,74);
  for (const [tag,asset] of Object.entries(catalog)) {
    const messages = JSON.parse(await readFile(path.join(dir,asset),'utf8'));
    assert.deepEqual(Object.keys(messages).sort(),sources.toSorted(),tag);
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
