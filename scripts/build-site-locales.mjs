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
export function languageBootstrap(script) {
  const catalog=JSON.parse(script.slice(script.indexOf('{'),script.lastIndexOf('}')+1));
  return `<style id="site-language-gate">html[data-language-loading] body{visibility:hidden}</style><script>(()=>{const catalog=${JSON.stringify(catalog)};const code=new URLSearchParams(location.search).get('lang');if(!location.pathname.startsWith('/en')||!Object.hasOwn(catalog,code))return;document.documentElement.dataset.languageLoading='';window.siteLanguageReady=fetch(catalog[code]).then(r=>{if(!r.ok)throw Error('Language unavailable');return r.json()});window.siteLanguageReady.catch(()=>{delete document.documentElement.dataset.languageLoading});})();</script>`;
}
