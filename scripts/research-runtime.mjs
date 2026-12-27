import {renderResearch,validateResearch} from './research-view.mjs';
const main=document.querySelector('main.research-main');
if(main){
 // Keep the anchor list usable before hydration and after CMS replacement.
 let tracking;
 function installPicker(){
  tracking?.abort();
  const nav=main.querySelector('.archive-grid nav');
  if(!nav||nav.querySelector('select'))return;
  const sections=[...main.querySelectorAll('.research-section')];
  const select=document.createElement('select');
  select.setAttribute('aria-label',nav.getAttribute('aria-label'));
  for(const a of nav.querySelectorAll('a'))select.add(new Option(a.textContent,a.hash));
  select.addEventListener('change',()=>{
   const link=[...nav.querySelectorAll('a')].find(a=>a.hash===select.value);
   link?.click();
  });
  const label=document.createElement('label');
  label.className='research-picker';
  label.append(nav.getAttribute('aria-label'),select);
  nav.append(label);
  const sync=()=>{
   const edge=nav.getBoundingClientRect().bottom+16;
   const current=sections.filter(section=>section.getBoundingClientRect().top<=edge).at(-1)||sections[0];
   if(current)select.value='#'+current.id;
  };
  sync();
  tracking=new AbortController();
  const options={passive:true,signal:tracking.signal};
  window.addEventListener('scroll',sync,options);
  window.addEventListener('resize',sync,options);
 }
 installPicker();
 const language=document.documentElement.lang.startsWith('en')?'en':'ko';
 const revision=new URLSearchParams(location.search).get('revision');
 const publishedQuery=new URLSearchParams({locale:language});
 if(/^research_(ko|en)_[0-9]{12}_[a-f0-9]{64}$/.test(revision||''))publishedQuery.set('revision',revision);
 const en=language==='en';let started=false,inFlight=false;let controller=new AbortController();let observer;let pendingRequest;
 const status=document.createElement('p');status.className='company-research-status';status.setAttribute('role','status');status.hidden=true;
 async function refresh(){
  if(inFlight||!main.isConnected)return;inFlight=true;status.hidden=true;
  try{
   const response=await fetch('/web-cms/public/company-research?'+publishedQuery,{signal:controller.signal,credentials:'omit',cache:'default',headers:{Accept:'application/json'}});
   if(!response.ok)throw Error('Published research unavailable');
   const data=await response.json();validateResearch(data);
   if(data.locale!==language||data.lifecycleStatus!=='published'||!/^[a-f0-9]{64}$/.test(data.sourceHash||''))throw Error('Published research mismatch');
   if(!main.isConnected)return;
   if(publishedQuery.has('revision')||data.sourceHash!==main.dataset.researchHash){
    main.innerHTML=renderResearch(data,{includeRehearsal:!publishedQuery.has('revision')});main.dataset.researchHash=data.sourceHash;
    installPicker();
    main.dispatchEvent(new CustomEvent('company:content-updated',{bubbles:true}));
   }
   main.dataset.researchVersion=data.sourceVersionId;
  }catch(error){
   if(error.name==='AbortError'||!main.isConnected)return;
   status.replaceChildren(document.createTextNode(en?'The latest research could not be loaded. ':'최신 연구 자료를 불러오지 못했습니다. '));
   const retry=document.createElement('button');retry.type='button';retry.textContent=en?'Try again':'다시 불러오기';retry.addEventListener('click',()=>void load(),{once:true});status.appendChild(retry);
   main.querySelector('.research-intro')?.appendChild(status);status.hidden=false;
  }finally{inFlight=false}
 }
 const load=()=>pendingRequest=refresh();
 const visible=()=>{
  const bounds=main.getBoundingClientRect();if(started||document.hidden||!main.getClientRects().length||bounds.bottom<=0||bounds.top>=innerHeight)return;
  started=true;observer?.disconnect();void load();
 };
 document.addEventListener('visibilitychange',visible);
 if('IntersectionObserver' in window){observer=new IntersectionObserver(visible);observer.observe(main)}
 visible();
 window.addEventListener('pagehide',()=>controller.abort());
 window.addEventListener('pageshow',event=>{if(event.persisted){controller=new AbortController();started=false;if(pendingRequest)void pendingRequest.finally(visible);else visible()}});
}
