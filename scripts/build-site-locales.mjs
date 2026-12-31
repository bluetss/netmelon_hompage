import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';

export async function publishLanguages(root, dist) {
  const read = async file => JSON.parse(await readFile(path.join(root,'data',file),'utf8'));
  const {translationPreferences: codes} = await read('voice-schedule.json');
  const sources = await read('site-locales/en.json');
  if (new Set(codes).size !== codes.length || new Set(sources).size !== sources.length) throw Error('Duplicate locale or message');
  const catalog = {};
  await mkdir(path.join(dist,'locales'),{recursive:true});
  for (const tag of codes) {
    if (tag === 'en' || tag === 'ko') continue;
    if (!/^[a-z]{2,3}(?:-[A-Z][a-z]{3})?$/.test(tag)) throw Error('Invalid language tag');
    const messages = await read('site-locales/'+tag+'.json');
    const values = sources.map(key => messages[key]);
    if (Object.keys(messages).length !== sources.length || values.some(value => typeof value !== 'string' || !value.trim() || /[⁇�]|<unk>/.test(value))) {
      throw Error('Incomplete website language '+tag);
    }
    const data = JSON.stringify(messages);
    const asset = tag+'.'+createHash('sha256').update(data).digest('hex').slice(0,16)+'.json';
    await writeFile(path.join(dist,'locales',asset),data);
    catalog[tag] = '/locales/'+asset;
  }
  return `<script defer src="/scripts/site-locales.js" data-locales='${JSON.stringify(catalog)}'></script>`;
}

// Start loading before the body can paint; the catalog is immutable and shared
// by subsequent page visits. Release the gate on both success and failure.

export function resolveSiteLanguage(tags, preferences) {
  for (const input of preferences) {
    if (!input) continue;
    try {
      const tag=Intl.getCanonicalLocales(input)[0];
      if(tags.includes(tag))return tag;
      const base=tag.split('-')[0];
      if(base==='zh')return /Hant|TW|HK|MO/i.test(tag)?'zh-Hant':'zh-Hans';
      const alias=base==='no'?'nb':base==='tl'?'fil':base;
      if(tags.includes(alias))return alias;
    } catch {}
  }
  return 'en';
}
export function languageBootstrap(script) {
  const catalog=JSON.parse(script.slice(script.indexOf('{'),script.lastIndexOf('}')+1));
  return `<style id="site-language-gate">html[data-language-loading] body{visibility:hidden}</style><script>(()=>{const catalog=${JSON.stringify(catalog)},tags=['ko','en',...Object.keys(catalog)],match=${resolveSiteLanguage.toString()};
  const url=new URL(location.href),explicit=url.searchParams.get('lang');
  if(['/ir','/ir/','/ir.html','/en/ir','/en/ir/','/en/ir.html'].includes(url.pathname)&&url.hash.startsWith('#reply='))document.documentElement.dataset.irReply='';
  let saved;try{saved=localStorage.getItem('netmelon-language')}catch{}
  const code=match(tags,[tags.includes(explicit)?explicit:null,(location.pathname==='/en'||location.pathname.startsWith('/en/'))?'en':null,tags.includes(saved)?saved:null,...(navigator.languages||[navigator.language])]);
  const english=location.pathname.startsWith('/en');
  if((code==='ko')===english || (!['ko','en'].includes(code)&&explicit!==code)){
    if(code==='ko')url.pathname=url.pathname.slice(3)||'/';
    else if(!english)url.pathname='/en'+(url.pathname==='/'?'/':url.pathname);
    url.searchParams.set('lang',code);document.documentElement.dataset.languageLoading='';location.replace(url);return;
  }
  document.documentElement.dataset.siteLanguage=code;
  if(!catalog[code])return;
  document.documentElement.dataset.languageLoading='';
  window.siteLanguageReady=fetch(catalog[code]).then(r=>{if(!r.ok)throw Error('Language unavailable');return r.json()});
  window.siteLanguageReady.catch(()=>{delete document.documentElement.dataset.languageLoading});
  })();</script>`;
}
