// Repaint only when the shared appearance or the size class changes.
const canvas=document.querySelector('[data-study="b"] canvas');
const ctx=canvas.getContext('2d');
const compact=matchMedia('(max-width:600px)');
function render(){
 const points=[];
 const rows=compact.matches?54:88;
 const style=getComputedStyle(canvas);
 const body=style.getPropertyValue('--particle-body').trim();
 const edge=style.getPropertyValue('--particle-edge').trim();
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const count=rows*4;
 const tau=Math.PI*2;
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
  ctx.globalAlpha=Math.min(1,.6+z/1600+.2*light);
  ctx.fillStyle=light>.88?edge:body;
  ctx.beginPath();
  ctx.arc(x,y,(1.4+light*1.1)*scale*88/rows,0,tau);
  ctx.fill();
 }
}

if(ctx){
 render();
 compact.addEventListener('change',render);
 new MutationObserver(render).observe(document.documentElement,{attributeFilter:['data-theme']});
}
