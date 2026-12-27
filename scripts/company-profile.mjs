// Keep the static introduction until a complete, newer publication is available.
const fields=['freedomStatement','companyIntroBody','mission','vision'];
function required(value){
  if(typeof value!=='string'||!value.trim())throw Error('Incomplete publication');
  return value.trim();
}

function english(data){
  if(data.targetLocale!=='en')throw Error('Unexpected language');
  const route=data.routes.find(item=>item.routeId==='company.overview');
  if(!route)return null;
  // The bundled v0.2 copy supersedes this legacy translation of the same
  // revision. Its route timestamp is later than the source snapshot and
  // it predates companyIntroBody. Never mix its six values with the new five.
  if(route.sourceVersionId==='mvc_v0_2' &&
     Date.parse(route.publishedAt)===Date.parse('2026-07-10T08:49:53.081Z') &&
     !route.fields.some(field=>field.fieldPath==='identity.companyIntroBody'))return null;
  const identity={}, values=new Map();
  for(const field of route.fields){
    const match=/^coreValues\.(.+)\.(title|body)$/.exec(field.fieldPath);
    const name=field.fieldPath.split('.')[1];
    if(!match&&(!field.fieldPath.startsWith('identity.')||!fields.includes(name)))continue;
    if(!['reviewed','published'].includes(field.status))throw Error('Unpublished translation');
    if(!match)identity[name]=field.targetText;
    else {
      const key=match[1];
      if(!values.has(key))values.set(key,{key});
      values.get(key)[match[2]]=field.targetText;
    }
  }
  return {...route,identity,coreValues:[...values.values()]};
}

export function publishedProfile(data,locale,baseline){
  if(data.isDefault)return null;
  const source=locale==='en'?english(data):data;
  if(!source)return null;
  const published=Date.parse(source.publishedAt);
  if(!Number.isFinite(published)||!Number.isFinite(baseline))throw Error('Invalid publication time');
  if(published<=baseline)return null;
  const version=required(source.sourceVersionId);
  const copy=fields.map(key=>required(source.identity[key]));
  const keys=new Set();
  const values=source.coreValues.map((item,i)=>{
    const key=required(item.key);
    if(keys.has(key))throw Error('Duplicate value');
    keys.add(key);
    return {title:required(item.title),body:required(item.body),order:item.order??i};
  }).sort((a,b)=>a.order-b.order);
  if(!values.length)throw Error('Missing values');
  return {copy,values,version};
}

function connect(heading){
  const main=heading.closest('main');
  const locale=document.documentElement.lang.startsWith('en')?'en':'ko';
  let started=false;
  async function refresh(){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),8000);
    try{
      const response=await fetch('/company/public-overview?locale='+locale,{
        signal:controller.signal,credentials:'omit',cache:'no-store',headers:{Accept:'application/json'}
      });
      // The local static preview has no Hosting API rewrites.
      if(response.status===404 && ['127.0.0.1','localhost'].includes(location.hostname))return;
      if(!response.ok)throw Error('Company publication HTTP '+response.status);
      const profile=publishedProfile(await response.json(),locale,Number(heading.dataset.published));
      main.querySelector('.company-profile-status')?.remove();
      if(!profile||!main.isConnected)return;
      const nodes=[heading,main.querySelector('.overview-copy'),main.querySelector('#company-detail-mission'),main.querySelector('#company-detail-vision')];
      const grid=main.querySelector('.company-core-value-grid');
      if(nodes.some(node=>!node)||!grid)throw Error('Missing company section');
      const cards=profile.values.map(({title,body},i)=>{
        const card=grid.querySelector('.company-core-value-card').cloneNode(true);
        card.querySelector('span').textContent='#'+(i+1);
        card.querySelector('h3').textContent=title;
        card.querySelector('p').textContent=body;
        return card;
      });
      nodes.forEach((node,i)=>{node.textContent=profile.copy[i]});
      grid.replaceChildren(...cards);
      main.dataset.profileVersion=profile.version;
      main.dispatchEvent(new CustomEvent('company:content-updated',{bubbles:true}));
    }catch(error){
      console.warn('Company profile refresh failed',error.name);
      const status=document.createElement('span');
      status.className='company-profile-status';
      status.setAttribute('role','status');
      status.textContent=locale==='en'?'Showing the previous company introduction. ':'이전 회사소개를 표시하고 있습니다. ';
      const retry=document.createElement('button');
      retry.dataset.companyAction='secondary';
      retry.type='button';
      retry.textContent=locale==='en'?'Try again':'다시 불러오기';
      retry.addEventListener('click',()=>{status.remove();void refresh()},{once:true});
      status.append(retry);
      main.querySelector('.overview-copy').after(status);
    }finally{clearTimeout(timer)}
  }
  function start(){
    if(started||document.hidden)return;
    started=true;
    document.removeEventListener('visibilitychange',start);
    void refresh();
  }
  document.addEventListener('visibilitychange',start);
  start();
}
if(typeof document!=='undefined'){
  const heading=document.getElementById('company-freedom-statement');
  if(heading)connect(heading);
}
