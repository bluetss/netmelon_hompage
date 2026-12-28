import {renderResearch,validateResearch} from './research-view.mjs';
const main=document.querySelector('main.research-main');
if(main){
 // Keep the anchor list usable before hydration and after CMS replacement.
 let tracking;
 function installPicker(){
  tracking?.abort();
  const nav=main.querySelector('.archive-grid nav');
  if(!nav||nav.querySelector('.research-picker')||!window.HTMLDialogElement?.prototype.showModal)return;
  const sections=[...main.querySelectorAll('.research-section')];
  const links=[...nav.querySelectorAll('a')];
  const title=nav.getAttribute('aria-label');
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.className='research-picker';
  trigger.setAttribute('aria-haspopup','dialog');
  const value=document.createElement('span');
  trigger.append(title,value);
  const sheet=document.createElement('dialog');
  sheet.className='research-sheet';
  sheet.setAttribute('aria-label',title);
  const header=document.createElement('div');
  header.className='research-sheet-header';
  const close=document.createElement('button');
  close.type='button';
  close.textContent='×';
  close.setAttribute('aria-label',document.documentElement.lang.startsWith('en')?'Close':'닫기');
  close.onclick=()=>sheet.close();
  header.append(title,close);
  const list=document.createElement('div');
  list.className='research-sheet-list';
  sheet.append(header,list);
  const rows=new Map();
  for(const link of links){
   const section=sections.find(item=>'#'+item.id===link.hash);
   if(!section)continue;
   const row=document.createElement('button');
   row.type='button';
   const count=document.createElement('span');
   count.textContent=section.querySelectorAll('.research-paper').length;
   row.append(link.textContent,count);
   row.onclick=()=>{
    sheet.close();
    link.click();
    sync();
   };
   rows.set(section,row);
   list.append(row);
  }
  if(!rows.size)return;
  nav.append(trigger);
  main.append(sheet);
  let active;
  const sync=()=>{
   if(!trigger.getClientRects().length){
    if(sheet.open)sheet.close();
    return;
   }
   const edge=nav.getBoundingClientRect().bottom+16;
   const current=sections.filter(section=>section.getBoundingClientRect().top<=edge).at(-1)||sections[0];
   if(active===current||!rows.has(current))return;
   rows.get(active)?.removeAttribute('aria-current');
   active=current;
   rows.get(active).setAttribute('aria-current','location');
   value.textContent=rows.get(active).firstChild.textContent;
  };
  trigger.onclick=()=>{
   sync();
   trigger.focus({preventScroll:true});
   sheet.showModal();
   rows.get(active)?.focus();
  };
  sheet.addEventListener('click',event=>{
   if(event.target===sheet&&event.clientY<sheet.getBoundingClientRect().top)sheet.close();
  });
  let start;
  header.onpointerdown=event=>{
   if(event.target!==header)return;
   header.setPointerCapture(event.pointerId);
   start=event.clientY;
  };
  header.onpointerup=event=>{
   if(header.hasPointerCapture(event.pointerId)&&event.clientY-start>56)sheet.close();
  };
  const resize=()=>{
   if(trigger.getClientRects().length){
    main.style.setProperty('--research-picker-height',nav.offsetHeight+'px');
   }else{
    main.style.removeProperty('--research-picker-height');
   }
   sync();
  };
  resize();
  tracking=new AbortController();
  const options={passive:true,signal:tracking.signal};
  window.addEventListener('scroll',sync,options);
  window.addEventListener('resize',resize,options);
  window.addEventListener('hashchange',sync,options);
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
