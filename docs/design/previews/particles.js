// A finite morph on entry or hover. No idle render loop.
const canvas=document.querySelector('[data-study="b"] canvas');
const ctx=canvas.getContext('2d');
const compact=matchMedia('(max-width:600px)');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const tau=2*Math.PI;
let cloud=[],amount=0,frame,introducing=false;

// Each point keeps its identity across the three forms.
function language(t,angle){
 const a=t*10,k=Math.floor(a),u=a-k,d=39*Math.cos(angle);
 if(a>=9 && a<9.2)return [930+600*u,530+d];
 if(k<2 || (k>=6 && k<9)){
  const right=k>=6,b=right?(a-6)*tau/3:a*tau/2;
  return [(right?793:325)+((right?120:125)+d)*Math.cos(b),
   (right?539:431)+((right?181:123)+d)*Math.sin(b)];
 }
 return [
  [553,249+370*u],[463+90*u,425],[237,640+165*u],
  [237+326*u,805],[1050,254+702*(u-.2)]
 ][k===9?4:k-2].map((v,i)=>v+(i===Number(k===3||k===5)?d:0));
}

// Stylised Asia-Pacific coastline in the visible hemisphere.
const land=[
 [[-99,68],[-60,72],[-27,76],[20,71],[60,63],[82,56],[61,48],[46,54],[38,45],[29,42],[35,35],[24,37],[22,30],[12,23],[2,21],[8,10],[4,7],[-6,14],[-3,1],[-9,5],[-13,17],[-21,23],[-31,8],[-38,20],[-48,27],[-59,17],[-71,14],[-79,33],[-93,38]],
 [[-92,33],[-76,29],[-63,8],[-52,12],[-68,-10],[-70,-29],[-81,-35],[-95,-10]],
 [[13,-22],[23,-16],[31,-12],[36,-18],[42,-10],[51,-26],[45,-38],[34,-34],[28,-31],[14,-35]],
 [[-6,1],[6,-6],[13,-9],[2,-8]],[[9,4],[18,7],[18,-3],[12,-4]],
 [[33,-3],[49,-6],[51,-10],[35,-8]],[[30,31],[43,45],[40,35]],
 [[19,19],[24,12],[23,6],[18,14]],[[66,-34],[72,-40],[64,-47]]
];
function continent(x,y){
 return land.some(poly=>{
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [a,b]=poly[i],[c,d]=poly[j];
   if((b>y)!==(d>y) && x<a+(c-a)*(y-b)/(d-b))inside=!inside;
  }
  return inside;
 });
}
function particle(i,n){
 const t=i/n,a=i*2.39996323,r=Math.sqrt(t);
 const x=r*Math.cos(a),y=r*Math.sin(a),z=Math.sqrt(1-t);
 const lat=Math.asin(.25*z-.968*y),lon=Math.atan2(x,.968*z+.25*y);
 const dry=continent(lon*360/tau,lat*360/tau);
 const line=Math.min(Math.abs(Math.sin(9*lon)),Math.abs(Math.sin(9*lat)))<.065;
 const globe=[600+435*x,540+435*y,dry?.93:line||r>.985?.48:.06];
 const net=Math.min(...[-1,1].map(s=>Math.abs(Math.sin(14*lon+s*19*lat+.65*Math.sin(32*x+23*s*y)))));
 const melon=[600+377*x,606+392*y,net<.32?.98:.18+.16*z];
 if(i%29===0){
  const u=t;
  if(u<.38)melon.splice(0,3,600+14*Math.sin(a)+24*u,229-320*u,.95);
  else melon.splice(0,3,460+470*(u-.38),105+12*Math.cos(a)+23*Math.sin(u*6),.95);
 }
 return [globe,melon,[...language(t,a),.57+.42*Math.sin(a)]];
}
function paint(value){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const moving=value!==0 && value!==.5 && value!==1;
 const step=moving?Math.ceil(cloud.length/6000):1;
 const index=value>.5?1:0,t=value*2-index;
 for(let i=0;i<cloud.length;i+=step){
  const p=cloud[i],a=p[index],b=p[index+1];
  const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
  ctx.globalAlpha=a[2]+(b[2]-a[2])*t;
  ctx.fillStyle=p.colors[Math.round(2*value)];
  const r=p.radius*(moving?1.4:1);
  if(moving)ctx.fillRect(x-r,y-r,2*r,2*r);
  else {ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
 }
}
function render(){
 const n=compact.matches?11664:30976,style=getComputedStyle(canvas);
 const colors=['--particle-body','--particle-edge'].map(key=>style.getPropertyValue(key).trim());
 if(cloud.length!==n)cloud=Array.from({length:n},(_,i)=>particle(i,n));
 cloud.forEach((p,i)=>{
  p.colors=[colors[Number(p[0][2]>.9)],colors[Number(p[1][2]>.9)],colors[Number(i%5===0)]];
  p.radius=(compact.matches?3.05:1.85)*(1+.15*Math.sin(i));
 });
 paint(amount);
}
function morph(target,intro=false){
 cancelAnimationFrame(frame);
 if(motion.matches)return;
 introducing=intro;
 const start=performance.now(),from=amount;
 function draw(now){
  const ms=now-start;
  const progress=ms<2350?Math.min(.5,(ms-650)/1800):.5+(ms-2350)/2000;
  const t=Math.min(1,Math.max(0,intro?progress:ms/1100));
  const part=t>.5?1:0,u=t*2-part;
  const next=from+(target-from)*(part+u*u*(3-2*u))/2;
  if(next!==amount){amount=next;paint(amount)}
  if(t<1)frame=requestAnimationFrame(draw);
  else introducing=false;
 }
 frame=requestAnimationFrame(draw);
}

if(ctx){
 render();
 compact.addEventListener('change',render);
 new MutationObserver(render).observe(document.documentElement,{attributeFilter:['data-theme']});
}

if(ctx && typeof window!=='undefined'){
 const reset=()=>{cancelAnimationFrame(frame);introducing=false;amount=0;paint(0)};
 const replay=()=>{
  if(motion.matches)return;
  amount=1;
  paint(1);
  morph(0,true);
 };
 motion.addEventListener('change',reset);
 const group=document.querySelector('.voice-product');
 let covered=false,visible=false,armed=true;
 const enter=()=>{
  if(visible && !covered && armed){armed=false;replay()}
 };
 if(group && 'IntersectionObserver' in window){
  // Sticky cards can occlude a canvas that still intersects the viewport.
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(entry.target===group){
     if(entry.intersectionRatio>=.55)group.classList.add("revealed");
     if(entry.intersectionRatio<=.08)group.classList.remove("revealed");
     if(entry.intersectionRatio>=.28){
      covered=true;
     }else if(entry.intersectionRatio<=.08)covered=false;
    }else visible=entry.intersectionRatio>=.55;
   }
   if(covered || !visible){
    if(!armed)reset();
    armed=true;
   }
   enter();
  },{threshold:[0,.08,.28,.55]});
  group.classList.add('ready');
  observer.observe(group);
  observer.observe(canvas);
 }else {visible=true;enter()}
 function hover(e,target){
  if(e.pointerType==='mouse' && !introducing && visible && !covered)morph(target);
 }
 canvas.addEventListener('pointerenter',e=>hover(e,1));
 canvas.addEventListener('pointerleave',e=>hover(e,0));
}
