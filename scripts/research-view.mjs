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
// Editorial reading for the rehearsal topic. Keep published CMS snapshots intact.
function rehearsalPapers(en) {
 return [
  {
   id:'actor-recall-strategies', date:'2026',
   title:en?'A Study on Line Memorization Strategies Based on Cognitive Theories of Memory':'인지심리학의 기억 이론에 기반한 대사 암기 전략 연구',
   url:'https://kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003366431',
   conclusion:en?'Kim reviewed five strategies for recalling lines, including exploring meaning and varying the rehearsal context. This review did not measure how quickly actors memorized a script.':'김규진은 대사의 의미를 찾고 연습 환경을 바꾸는 등 다섯 가지 암기 전략을 문헌에서 정리했습니다. 암기 시간이 얼마나 줄어드는지는 이 연구에서 측정하지 않았습니다.',
   application:en?'Research question for Rehearsal Packs · After equal preparation time, can speakers answer a different question without seeing their lines?':'리허설팩 연구 질문 · 같은 시간 동안 연습한 뒤 상대의 질문이 달라져도 대본 없이 답할 수 있을까요?',
  },
  {
   id:'actor-dialogue-movement', date:'2001.09',
   title:'Learning dialogue with and without movement',
   url:'https://pubmed.ncbi.nlm.nih.gov/11716055/',
   conclusion:en?'In two experiments, people without acting training remembered more dialogue when they paired speech with directed movements. The experiments tested recall of the script.':'두 실험에서 연기 경험이 없는 참가자들은 말로만 연습할 때보다 지시에 따라 움직이며 말했을 때 대사를 더 많이 기억했습니다. 실험은 대본의 내용을 얼마나 기억했는지 평가했습니다.',
   application:en?'Research question · Does acting out a scene help speakers recall their lines the next day when they only hear their partner?':'리허설팩 연구 질문 · 장면에 맞춰 행동하며 연습하면 다음 날 상대의 말만 듣고도 내 대사를 더 잘 떠올릴까요?',
  },
 ];
}
// Older CMS editions stored apostrophes as HTML references. Normalize only
// this punctuation before the shared row escapes the title as plain text.
function paperTitle(title) {
 return String(title).replace(/&(?:#x27|#39|apos);/gi, "'");
}
// Keep the published CMS snapshot and the wording of research findings intact.
function trainingApplication(text) {
 return text
  .replaceAll('학습 에이전트','훈련 에이전트')
  .replaceAll('학습 기록','훈련 기록')
  .replaceAll('학습 내용은','훈련한 콘텐츠는')
  .replaceAll('성인 학습자도','성인도')
  .replaceAll('학습자의 훈련 결과','개인별 훈련 결과')
  .replaceAll('원문과 번역을 듣고 학습 언어별 콘텐츠로 말하기를 훈련합니다.',
              '훈련 언어를 선택하고 원문과 뜻을 들으며 말하기를 훈련합니다.')
  .replaceAll('학습 언어','훈련 언어');
}
export function renderResearch(data, {includeRehearsal = true} = {}) {
 validateResearch(data);
 const en=data.locale==='en';
 const toc=data.categories.map(c=>`<a href="#${esc(c.id)}">${esc(c.title)}</a>`).join('');
 const existing = new Set(data.categories.flatMap(c=>c.papers.flatMap(p=>[p.id,p.url])));
 const additions = includeRehearsal ? rehearsalPapers(en).filter(p=>!existing.has(p.id)&&!existing.has(p.url)) : [];
 const chapters=data.categories.map(category=>{
  const c=category.id==='speech'?{...category,papers:[...category.papers,...additions]}:category;
  const [name,problem,ko,english]=fields.get(c.id)||[];
  const papers=c.papers.map(p=>`<li class="research-paper company-content-row" data-company-component="content-item" data-research-paper="${esc(p.id)}">
${contentRowBody({title:paperTitle(p.title),description:p.conclusion,descriptionClass:'research-summary',href:p.url,meta:p.date?[{text:p.date,className:'research-meta'}]:[]})}
${p.application?`<p class="paper-use"><strong>${esc(data.implementationColumns[1])}</strong> ${esc(en?p.application:trainingApplication(p.application))}</p>`:''}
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
