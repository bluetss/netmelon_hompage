import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const app=path.resolve(root,'../naepopquiz_app/application');
const bundle=path.join(root,'data/app-premium-guide.json');
const panelPath='lib/features/billing/widgets/premium_benefits_panel.dart';
const hash=value=>createHash('sha256').update(value).digest('hex');
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function premiumMessages(panel,arb){
 const block=panel.match(/enum PremiumBenefit\s*\{([^}]+)\}/)?.[1];
 if(!block)throw Error('App Premium benefit contract missing');
 const names=block.split(',').map(s=>s.trim()).filter(Boolean);
 const binding=method=>{
  const body=panel.match(new RegExp('String '+method+'\\(AppLocalizations strings\\) => switch \\(this\\) \\{([\\s\\S]*?)\\n  \\};'))?.[1];
  if(!body)throw Error('App Premium '+method+' binding missing');
  return Object.fromEntries([...body.matchAll(/PremiumBenefit\.(\w+)\s*=>\s*strings\.(\w+)/g)].map(m=>[m[1],m[2]]));
 };
 const titles=binding('title'),summaries=binding('summary');
 return names.map(id=>{
  const titleKey=titles[id],summaryKey=summaries[id];
  if(!titleKey||!summaryKey||typeof arb[titleKey]!=='string'||!arb[titleKey].trim()||typeof arb[summaryKey]!=='string'||!arb[summaryKey].trim())throw Error('App Premium message missing: '+id);
  return {id,titleKey,summaryKey,title:arb[titleKey],summary:arb[summaryKey]};
 });
}

export async function loadPremiumGuide(){
 const panel=await readFile(path.join(app,panelPath),'utf8').catch(error=>{if(error.code==='ENOENT')return null;throw error});
 if(panel===null){
  const stored=JSON.parse(await readFile(bundle,'utf8'));
  if(stored.schema!=='app-premium-guide.v1'||hash(JSON.stringify(stored.locales))!==stored.messageHash)throw Error('Bundled App Premium guide drift');
  return stored;
 }
 const locales={},sources={[panelPath]:hash(panel)};
 for(const locale of ['ko','en']){
  const source='lib/l10n/app_'+locale+'.arb',raw=await readFile(path.join(app,source),'utf8');
  sources[source]=hash(raw);locales[locale]=premiumMessages(panel,JSON.parse(raw));
 }
 return {schema:'app-premium-guide.v1',sourceRepository:'naepopquiz_app',sources,messageHash:hash(JSON.stringify(locales)),locales};
}

export function premiumGuideBody(locale,items){
 const en=locale==='en',title=en?'Premium benefits':'프리미엄 안내',text=(ko,enText)=>en?enText:ko;
 const paths={
  backgroundPlayback:'M4 14v-3a8 8 0 0 1 16 0v3 M4 13H3v6h4v-6H4 M20 13h1v6h-4v-6h3',
  adFreePlayback:'M8 8h8v8H8z M4 4l16 16 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',
  advancedVoiceModels:'M4 10v4 M8 6v12 M12 3v18 M16 7v10 M20 10v4',
  studioAccess:'M4 20h16V8H4z M4 8l3-4h13 M8 8l3-4 M14 8l3-4 M10 12l5 3-5 3z',
  offlinePackage:'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5'
 };
 return `<main class="premium-guide-page"><article class="premium-guide" data-premium-guide><header class="premium-guide-intro"><p class="premium-guide-label">${title}</p><h1>${text('프리미엄으로,<br>훈련에 더 몰입하세요.','More ways to focus.<br>More with Premium.')}</h1><p>${text('화면을 꺼도 광고 없이 듣고, 저장한 대화는 인터넷 없이도 따라 말하세요.','Listen ad-free with the screen off and shadow saved conversations offline.')}</p><div class="company-action-pair" data-company-component="action-group"><a class="story-link" data-company-action="secondary" href="/${en?'en/':''}products/naepopquiz?lang=${locale}#product-premium">${text('제품소개로 돌아가기','Back to product introduction')}</a><a class="story-link" data-company-action="primary" href="https://app-dev.naepopquiz.com/billing">${text('프리미엄 구독하기','Subscribe to Premium')}</a></div></header><div class="premium-guide-benefits">`+
  items.map(item=>`<section class="premium-guide-benefit" id="premium-${item.id}">${paths[item.id]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[item.id]}"></path></svg>`:''}<h2 data-company-component="item-title">${escape(item.title)}</h2><p>${escape(item.summary).replaceAll('\\n','<br>').replaceAll('\n','<br>')}</p></section>`).join('')+
  '</div></article></main>';
}

export async function generatePremiumGuide(dist){
 const guide=await loadPremiumGuide();
 for(const locale of ['ko','en']){
  const prefix=locale==='en'?'en/':'',title=locale==='en'?'Premium benefits':'프리미엄 안내';
  let html=await readFile(path.join(dist,prefix+'documents.html'),'utf8');
  html=html.replace(/<main\b[\s\S]*?<\/main>/,()=>premiumGuideBody(locale,guide.locales[locale]))
   .replace(/<title>.*?<\/title>/,`<title>${title} | ${locale==='en'?'Naepopquiz':'내팝퀴즈'}</title>`)
   .replace(/(<meta name="description" content=")[^"]*/,`$1${title}`)
   .replaceAll('netmelonai.com/en/documents','netmelonai.com/en/premium').replaceAll('netmelonai.com/documents','netmelonai.com/premium')
   .replace(/(<a class="lang-link" href=")[^"]+/,`$1/${locale==='en'?'':'en/'}premium`);
  await writeFile(path.join(dist,prefix+'premium.html'),html);
 }
 await writeFile(path.join(dist,'premium-guide-source.json'),JSON.stringify(guide,null,2)+'\n');
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const guide=await loadPremiumGuide(),serialized=JSON.stringify(guide,null,2)+'\n';
 if(process.argv.includes('--check')){
  if(await readFile(bundle,'utf8')!==serialized)throw Error('App Premium guide changed; run node scripts/premium-guide.mjs to refresh the standalone build input');
 }else await writeFile(bundle,serialized);
 console.log('App Premium guide: native benefit bindings and ko/en messages shared');
}
