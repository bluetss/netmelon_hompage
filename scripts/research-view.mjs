import {contentRowBody} from './company-content-row.mjs';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateResearch(data) {
 if(data.schemaId!=='npq.company_research.v1'||data.siteId!=='company'||!['ko','en'].includes(data.locale))throw Error('Invalid research source identity');
 if(!Array.isArray(data.categories)||data.categories.length>30)throw Error('Invalid research categories');
 const ids=new Set();let count=0;
 for(const category of data.categories){
  if(!/^[a-z0-9][a-z0-9_-]*$/.test(category.id)||!category.title||ids.has(category.id))throw Error('Invalid/duplicate research category');ids.add(category.id);
  for(const paper of category.papers){
   const url=new URL(paper.url);if(url.protocol!=='https:'||url.username||url.password||!paper.title||!paper.conclusion||ids.has(paper.id))throw Error('Invalid/duplicate research paper');ids.add(paper.id);count++;
  }
 }
 if(count>200)throw Error('Research paper bound exceeded');
 return data;
}
export function renderResearch(data, appOrigin="https://naepopquiz.com") {
 validateResearch(data);const en=data.locale==='en',prefix=en?'/en':'';
 const chapters=data.categories.map(category=>`<section data-company-card class="research-section" id="${esc(category.id)}" aria-labelledby="${esc(category.id)}-title">
 <h2 data-company-component="section-title" id="${esc(category.id)}-title">${esc(category.title)}</h2><ul class="research-papers company-content-list">
 ${category.papers.map(paper=>`<li data-company-component="content-item" class="research-paper company-content-row" data-research-paper="${esc(paper.id)}">${contentRowBody({title:paper.title,description:paper.conclusion,descriptionClass:"research-summary",href:paper.url,meta:paper.date?[{text:paper.date,className:"research-meta"}]:[]})}</li>`).join('\n')}
 </ul></section>`);
 const application=data.categories.map(category=>`<h3 data-company-component="item-title" class="research-checklist-topic" id="implementation-${esc(category.id)}">${esc(category.title)}</h3><table data-company-component="data-table" class="research-checklist-table" aria-labelledby="implementation-${esc(category.id)}"><thead><tr>${data.implementationColumns.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead><tbody>${category.papers.filter(p=>p.application).map(p=>`<tr><th scope="row" lang="en">${esc(p.title)}</th><td>${esc(p.application)}</td></tr>`).join('')}</tbody></table>`).join('\n');
 const intro=`<header data-company-component="intro" class="research-intro"><h1 data-company-component="section-title">${esc(data.title)}</h1><p data-company-component="body">${esc(data.intro)}</p></header>`;
 return `<div class="company-card" data-company-card>${intro}${(chapters[0]||'').replace(' data-company-card','')}</div>${chapters.slice(1).join('')}<section data-company-card class="research-section research-checklist" aria-labelledby="research-checklist-title"><h2 data-company-component="section-title" id="research-checklist-title">${esc(data.implementationTitle)}</h2><p data-company-component="body" id="research-checklist-description">${esc(data.implementationIntro)}</p>${application}</section><section data-company-card class="research-actions" aria-label="${en?'Start training':'내팝퀴즈 시작하기'}"><h2 data-company-component="section-title">${esc(data.actionTitle)}</h2><a class="story-link" data-company-action="secondary" href="${prefix}/install">${esc(data.installLabel)}</a><a class="story-link" data-company-action="secondary" data-app-homepage-link href="${esc(appOrigin)}/">${esc(data.webLabel)}</a></section>`;
}
