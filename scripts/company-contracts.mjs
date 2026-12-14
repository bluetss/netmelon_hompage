import {readFile} from 'node:fs/promises';

// Reject unsupported vocabulary rather than silently ignoring new schema rules.
export function validateSchema(value, schema, location='$') {
  const supported=new Set(['$schema','type','const','enum','required','properties','additionalProperties','items','minItems','uniqueItems','pattern','minLength']);
  for(const key of Object.keys(schema)) if(!supported.has(key)) throw Error(`Unsupported schema keyword: ${key}`);
  const fail=reason=>{throw Error(`${location}: ${reason}`);};
  if(schema.type&&!['object','array','string'].includes(schema.type))fail('unsupported schema type');
  if(schema.const!==undefined&&value!==schema.const)fail('unexpected constant');
  if(schema.enum&&!schema.enum.includes(value))fail('unsupported value');
  if(schema.type==='object') {
    if(value===null||typeof value!=='object'||Array.isArray(value))fail('object required');
    for(const key of schema.required||[])if(!(key in value))fail(`missing ${key}`);
    for(const [key,item] of Object.entries(value)) {
      if(!schema.properties?.[key]&&schema.additionalProperties===false)fail(`unknown ${key}`);
      if(schema.properties?.[key])validateSchema(item,schema.properties[key],`${location}.${key}`);
    }
  }
  if(schema.type==='array') {
    if(!Array.isArray(value))fail('array required');
    if(value.length<(schema.minItems||0))fail('too few items');
    if(schema.uniqueItems&&new Set(value.map(v=>JSON.stringify(v))).size!==value.length)fail('duplicate items');
    value.forEach((item,i)=>validateSchema(item,schema.items,`${location}[${i}]`));
  }
  if(schema.type==='string') {
    if(typeof value!=='string')fail('string required');
    if(value.length<(schema.minLength||0))fail('empty string');
    if(schema.pattern&&!new RegExp(schema.pattern).test(value))fail('invalid format');
  }
}
export async function loadCompanyContracts(root=new URL('../',import.meta.url)) {
  const contract=JSON.parse(await readFile(new URL('contracts/company-pages.json',root),'utf8'));
  const schema=JSON.parse(await readFile(new URL('contracts/company-pages.schema.json',root),'utf8'));
  validateSchema(contract,schema);
  const pages=new Map();
  for(const page of contract.pages) {
    if(pages.has(page.route))throw Error(`Duplicate page contract: ${page.route}`);
    if(page.locale!==(page.route.startsWith('en/')?'en':'ko'))throw Error(`Locale mismatch: ${page.route}`);
    if(page.contentSource.includes('..')||page.contentSource.startsWith('/'))throw Error('Content source must stay in repository');
    await readFile(new URL(page.contentSource,root));
    pages.set(page.route,page);
  }
  for(const page of pages.values())if(page.locale==='en'&&!pages.has(page.route.slice(3)))throw Error(`Missing Korean counterpart: ${page.route}`);
  return {...contract,pages};
}
export const componentRules=Object.freeze({
  intro:['research-intro','problems-hero-inner'],
  eyebrow:['story-kicker','ir-kicker','hero-eyebrow','problems-kicker'],
  lead:['overview-copy','company-freedom-statement','problems-hero-copy','ir-subtitle'],
  'action-group':['product-entry-buttons','problem-card-actions','ir-form-actions','detail-actions'],
  'content-item':['company-content-row','info-card','structure-card','contact-card','company-core-value-card','ir-card','ir-form-card','problem-card','problem-detail-section','problem-application-form','technology-section','technology-card','stack-card','quote-card','research-paper','job-row'],
  'item-list':['list-info','technology-grid','problem-detail-grid','compact-grid','message-grid','principle-grid','contact-grid'],
  meta:['story-kicker','research-meta','ir-kicker','meta-chip'],
});
export function componentRole(node) {
  const classes=(node.attrs?.class||'').split(/\s+/);
  if(node.tag==='h1')return 'section-title';
  if(node.tag==='table')return 'data-table';
  for(const [role,names] of Object.entries(componentRules))if(classes.some(c=>names.includes(c)))return role;
  if(['h1','h2','h3'].includes(node.tag)) {
    const nested=['policy-content','company-privacy-document','job-row','detail-section','info-card','structure-card','contact-card','ir-card','ir-form-card'];
    for(let parent=node.parent;parent;parent=parent.parent)if((parent.attrs?.class||'').split(/\s+/).some(c=>nested.includes(c)))return 'item-title';
    return node.tag==='h3'||classes.includes('job-title')?'item-title':'section-title';
  }
  return ['p','li'].includes(node.tag)?'body':null;
}
