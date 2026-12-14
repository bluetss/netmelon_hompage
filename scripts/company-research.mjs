import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {renderResearch} from './research-view.mjs';
export {validateResearch,renderResearch} from './research-view.mjs';
export async function generateResearch(root=new URL('../',import.meta.url)) {
 for(const locale of ['ko','en']){
  const data=JSON.parse(await readFile(new URL(`data/company-research.${locale}.json`,root),'utf8'));
  if(data.locale!==locale)throw Error('Research locale mismatch');
  const target=new URL(locale==='ko'?'research.html':'en/research.html',root);const html=await readFile(target,'utf8');
  const canonical=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
  const sourceHash=data.sourceHash||createHash('sha256').update(canonical(data)).digest('hex');
  const result=html.replace(/(<main\b[^>]*class="[^"]*research-main[^"]*"[^>]*>)[\s\S]*?<\/main>/,(_,open)=>open.replace(/ data-research-composed="[^"]*"/g,'').replace(/ data-research-hash="[^"]*"/g,'').replace('>',' data-research-composed="true" data-research-hash="'+sourceHash+'">')+renderResearch(data)+'</main>');
  if(result===html&&!html.includes('data-research-paper='))throw Error('Research target missing');
  await writeFile(target,result);
 }
}
