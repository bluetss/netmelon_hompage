// One continuous family of curves, driven only by the visitor's scroll.
const tau=2*Math.PI;
const round=n=>Math.round(n*10)/10;
const polar=(angle,radius)=>[round(240+radius*Math.sin(angle)),round(240-radius*Math.cos(angle))];

export function contour(scene,i,t){
  const v=i/23, a=t*tau, k=v*2-1;
  if(scene===0){
    const r=144+31*Math.cos(3*a+.9*k)+16*k;
    const theta=a+.85*k;
    return [240+r*Math.cos(theta),240+r*Math.sin(theta)*.9+21*Math.cos(2*theta+k)];
  }
  if(scene===1){
    const x=Math.cos(a);
    const envelope=Math.pow(1-x*x,1.25);
    return [240+224*x,240+envelope*(106*Math.sin(5*x+1.65*k)+33*Math.sin(a)+34*k)];
  }
  const longitude=(i%12)*Math.PI/12;
  const latitude=(i-17.5)/6;
  const x=i<12?Math.cos(a)*Math.cos(longitude):Math.cos(a)*Math.sqrt(1-latitude*latitude);
  const y=i<12?Math.sin(a)*.98+.2*Math.sin(longitude)*Math.cos(a):latitude*.98+.2*Math.sin(a)*Math.sqrt(1-latitude*latitude);
  return [240+176*(.92*x+.39*y),240+176*(.92*y-.39*x)];
}

function svgNode(tag,parent,attrs={}){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [name,value] of Object.entries(attrs))node.setAttribute(name,value);
  parent.append(node);
  return node;
}
function artwork(parent,kind){
  return svgNode('svg',parent,{viewBox:'0 0 480 480',class:kind,'aria-hidden':'true',focusable:'false'});
}
function form(host,scene,previous){
  const svg=artwork(host,'company-form');
  const group=svgNode('g',svg);
  const transitions=[];
  for(let i=0;i<24;i++){
    const line=Array.from({length:161},(_,j)=>{
      let [x,y]=contour(scene,i,j/160);
      return round(x)+','+round(y);
    });
    const d='M'+line.join('L')+'Z';
    const path=svgNode('path',group,{d,opacity:.38+.6*i/23});
    if(previous && CSS.supports('d','path("M0,0L1,1")')){
      const from=previous.children[i].getAttribute('d');
      const tween=path.animate([{d:'path("'+from+'")'},{d:'path("'+d+'")'}],
        {duration:1000,fill:'both',easing:'ease-in-out'});
      tween.pause();
      transitions.push(tween);
    }
  }
  const links=svgNode('g',svg);
  if(scene===2){
    for(const [angle,radius] of [[.65,130],[2.2,140],[4.2,105],[5.6,155]]){
      const [cx,cy]=polar(angle,radius);
      svgNode('path',links,{d:`M240 220 Q${cx} 130 ${cx} ${cy}`,class:'connection'});
      svgNode('circle',links,{cx,cy,r:7});
    }
    svgNode('circle',links,{cx:240,cy:220,r:10});
  }
  let last;
  return {svg,group,draw(t){
    if(t===last)return;
    last=t;
    for(const tween of transitions)tween.currentTime=(1-t)*1000;
    links.style.opacity=String(Math.max(0,1-2*t));
    group.setAttribute('transform',`translate(240 240) rotate(${round(t*(scene===1?-12:18))}) scale(${1-t*.12}) translate(-240 -240)`);
  }};
}

function values(root){
  const grid=root.querySelector('.company-core-value-grid');
  const svg=artwork(root.querySelector('#core-values .company-message'),'company-compass');
  function rebuild(){
    svg.replaceChildren();
    const items=[...grid.children];
    const count=items.length;
    svg.toggleAttribute('hidden',count<3);
    if(count<3)return;
    const vertices=items.map((_,i)=>polar(i*tau/count,196));
    for(let i=0;i<9;i++){
      const points=items.map((_,j)=>polar(j*tau/count+i*.048,196-i*15));
      svgNode('polygon',svg,{points:points.join(' '),opacity:1-i*.09});
    }
    vertices.forEach(([cx,cy],i)=>{
      const group=svgNode('g',svg);
      svgNode('path',group,{d:`M240 240L${cx} ${cy}`});
      svgNode('circle',group,{cx,cy,r:10});
      const highlight=()=>group.classList.add('highlight');
      const clear=()=>group.classList.remove('highlight');
      items[i].addEventListener('pointerenter',highlight);
      items[i].addEventListener('pointerleave',clear);
      items[i].addEventListener('pointercancel',clear);
    });
  }
  rebuild();
  new MutationObserver(rebuild).observe(grid,{childList:true});
}

function mount(root){
  const panels=['#company .hero-motto-copy','#team-mission .story-content','#team-vision .story-content'];
  const forms=[];
  panels.forEach((selector,i)=>forms.push(form(root.querySelector(selector),i,forms[i-1]?.group)));
  values(root);
  const history=root.querySelector('.company-history-list');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function update(){
    const height=Math.max(1,innerHeight);
    const offsets=forms.map(({svg})=>{
      const top=svg.closest('[data-company-card]').getBoundingClientRect().top;
      const start=height*.84;
      const end=Math.min(start-1,Math.max(height*.18,96));
      return motion.matches?0:Math.min(1,Math.max(0,(top-end)/(start-end)));
    });
    const b=history.getBoundingClientRect();
    forms.forEach((form,i)=>form.draw(offsets[i]));
    const progress=motion.matches?1:Math.min(1,Math.max(0,(height-b.top)/Math.max(1,b.height)));
    history.style.setProperty('--timeline-progress',String(progress));
  }
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  motion.addEventListener('change',update);
  root.addEventListener('company:content-updated',update);
  new ResizeObserver(update).observe(history);
  update();
}
if(typeof document!=='undefined'){
  const root=document.querySelector('main[data-company-type="company"]');
  if(root)mount(root);
}
