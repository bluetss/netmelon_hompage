import {premiumStory} from './premium-story.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const app=path.resolve(root,'../naepopquiz_app/application');
const bundle=path.join(root,'data/app-premium-guide.json');
const panelPath='lib/features/billing/widgets/premium_benefits_panel.dart';
const hash=value=>createHash('sha256').update(value).digest('hex');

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

export const premiumGuideBody=premiumStory;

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
  html=html.replace('</head>','<script type="module" data-premium-story-runtime src="/scripts/premium-story.js"></script></head>');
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
