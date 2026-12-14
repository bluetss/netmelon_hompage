// Repaint only when the shared appearance or the size class changes.
const canvas=document.querySelector('[data-study="b"] canvas');
const ctx=canvas.getContext('2d');
const compact=matchMedia('(max-width:600px)');
// Hand-constructed centre lines for 내 / 팝 / 퀴 / 즈 in a 1200 × 1080 field.
const strokes=[
 [210,181,210,420],[210,420,365,420],[413,146,413,488],[413,304,523,304],[523,146,523,488],
 [654,157,855,157],[693,157,693,296],[815,157,815,296],[654,296,855,296],
 [940,133,940,315],[940,224,1010,224],[686,369,686,494],[940,369,940,494],
 [686,426,940,426],[686,494,940,494],
 [206,608,418,608],[418,608,418,775],[206,693,418,693],[179,775,441,775],
 [310,775,310,940],[523,589,523,940],
 [682,619,966,619],[827,619,652,814],[827,619,995,814],[647,922,1003,922]
];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const tau=2*Math.PI;
let cloud=[],amount=0,frame;
function shape(i,n){
 const along=i*strokes.length/n;
 const [x,y,u,v]=strokes[Math.floor(along)];
 const t=along%1,angle=Math.atan2(v-y,u-x);
 const phase=i*2.399963+4*t;
 const r=29+6*Math.sin(5*t+x);
 const d=r*Math.cos(phase);
 return [x+(u-x)*t-d*Math.sin(angle),y+(v-y)*t+d*Math.cos(angle),Math.sin(phase)];
}
function paint(value){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const moving=value>0 && value<1;
 const step=moving?Math.ceil(cloud.length/6000):1;
 for(let k=0;k<cloud.length;k+=step){
  const p=cloud[k];
  const x=p.x+(p.u-p.x)*value,y=p.y+(p.v-p.y)*value;
  ctx.globalAlpha=p.alpha+(p.shade-p.alpha)*value;
  ctx.fillStyle=p.color;
  const r=p.r*(1-.2*value);
  if(moving)ctx.fillRect(x-r,y-r,2*r,2*r);
  else {ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
 }
}
function render(){
 const points=[];
 const rows=compact.matches?54:88;
 const style=getComputedStyle(canvas);
 const body=style.getPropertyValue('--particle-body').trim();
 const edge=style.getPropertyValue('--particle-edge').trim();
 const count=rows*4;
 cloud=[];
 for(let i=0;i<count;i++){
  const a=i*tau/count;
  const c=Math.cos(a), s=Math.sin(a);
  for(let j=0;j<rows;j++){
   const b=j*tau/rows;
   const r=323+128*Math.cos(b)+39*Math.sin(3*a+b);
   const x=r*c,y=r*s,z=154*Math.sin(2*a)+95*Math.sin(b);
   const h=y*.57-z*.82, depth=y*.82+z*.57;
   const scale=1280/(1370-depth);
   points.push([600+(x*.91+h*.41)*scale,540+(h*.91-x*.41)*scale,depth,scale,b,a]);
  }
 }
 for(const [x,y,z,scale,b,a] of points.sort((p,q)=>p[2]-q[2])){
  const light=(1+Math.cos(b-2*a))*.5;
  const [u,v,z2]=shape(cloud.length,points.length);
  cloud.push({x,y,u,v,shade:.57+.4*z2,alpha:Math.min(1,.6+z/1600+.2*light),
   color:light>.88?edge:body,r:(1.4+light*1.1)*scale*88/rows});
 }
 paint(amount);
}

function morph(target,intro=false){
 cancelAnimationFrame(frame);
 const start=performance.now()+(intro?650:0),from=amount;
 function draw(now){
  if(now<start){frame=requestAnimationFrame(draw);return}
  const t=Math.min(1,Math.max(0,(now-start)/1100));
  amount=from+(target-from)*t*t*(3-2*t);
  paint(amount);
  if(t<1)frame=requestAnimationFrame(draw);
 }
 if(!motion.matches)frame=requestAnimationFrame(draw);
}

if(ctx){
 render();
 compact.addEventListener('change',render);
 new MutationObserver(render).observe(document.documentElement,{attributeFilter:['data-theme']});
}

if(ctx && typeof window!=='undefined'){
 const reset=()=>{cancelAnimationFrame(frame);amount=0;paint(0)};
 motion.addEventListener('change',reset);
 if(!motion.matches){amount=1;paint(1);morph(0,true)}
 canvas.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')morph(1)});
 canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')morph(0)});
 const group=document.querySelector('.voice-product');
 if(group && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){group.classList.add('revealed');observer.disconnect()}
  },{threshold:.28});
  group.classList.add('ready');
  observer.observe(group);
 }
}
