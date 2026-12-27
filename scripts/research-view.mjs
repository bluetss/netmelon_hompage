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
const fields = new Map([
 ['speech',['Speech & Shadowing','learning-content-lead','같은 대화를 반복할 때 말의 속도와 정확성은 어떻게 달라질까요?','How does repeating a conversation affect fluency and accuracy?']],
 ['language-learning',['Second Language Acquisition','learning-content-lead','문장 속에서 익힌 어휘와 문법을 새로운 대화에서도 쓸 수 있을까요?','Can learners use words and grammar from one conversation in another?']],
 ['memory',['Neuroscience & Memory','adaptive-shadowing-stream','방금 말한 표현을 며칠 뒤에도 기억하게 하는 조건을 살펴봅니다.','What helps a phrase stay in memory for days?']],
 ['recall',['Retrieval Practice','learning-content-lead','답을 보기 전에 표현을 직접 떠올리는 과정이 기억에 미치는 영향을 살펴봅니다.','How does recalling a phrase before seeing the answer affect memory?']],
 ['physiology',['Physiology & Memory',null,'수면과 스트레스, 신체 활동이 기억에 미치는 영향을 검토합니다.','How do sleep, stress and physical activity affect memory?']],
 ['language-brain',['Language & Cognition',null,'낯선 소리를 구별하고 의미와 연결하는 과정을 살펴봅니다.','How do people distinguish unfamiliar sounds and connect them to meaning?']],
 ['ai',['Human–AI Interaction','llm-content-engineering','도움을 받아 만든 표현을 스스로 말할 수 있으려면 어떤 훈련이 필요할까요?','What helps people use AI-assisted expressions independently?']],
 ['scheduling',['Adaptive Scheduling','adaptive-shadowing-stream','훈련 기록을 바탕으로 다음에 말해 볼 표현과 시점을 어떻게 정할까요?','How can training history inform what to revisit and when?']]
]);
export function renderResearch(data) {
 validateResearch(data);
 const en=data.locale==='en';
 const toc=data.categories.map(c=>`<a href="#${esc(c.id)}">${esc(c.title)}</a>`).join('');
 const chapters=data.categories.map(c=>{
  const [name,problem,ko,english]=fields.get(c.id)||[];
  const papers=c.papers.map(p=>`<li class="research-paper company-content-row" data-company-component="content-item" data-research-paper="${esc(p.id)}">
${contentRowBody({title:p.title,description:p.conclusion,descriptionClass:'research-summary',href:p.url,meta:p.date?[{text:p.date,className:'research-meta'}]:[]})}
${p.application?`<p class="paper-use"><strong>${esc(data.implementationColumns[1])}</strong> ${esc(p.application)}</p>`:''}
  </li>`).join('');
  return `<section class="research-section" id="${esc(c.id)}" tabindex="-1">
${!en&&name?`<small lang="en">${name}</small>`:''}
   <h2>${esc(c.title)} <sup>${c.papers.length}</sup></h2>
${name?`<p>${esc(en?english:ko)}</p>`:''}
   <ul class="research-papers company-content-list">${papers}</ul>
${problem?`<a class="field-problem" href="${en?'/en':''}/problems/${problem}">${en?'Explore this open problem':'관련 과제 보기'}</a>`:''}
  </section>`;
 }).join('');
 return `<div data-company-card class="research-archive">
 <header class="research-intro" data-company-component="intro"><h1 data-company-component="section-title">${esc(data.title)}</h1><p data-company-component="body">${esc(data.intro)}</p></header>
 <div class="archive-grid"><nav aria-label="${en?'Research areas':'연구 분야'}">${toc}</nav><div>${chapters}</div></div>
 </div>`;
}
