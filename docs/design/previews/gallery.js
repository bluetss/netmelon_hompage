// Later sticky cards cover earlier ones even when both rectangles intersect.
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const videos=[...document.querySelectorAll('.product-demo video')];
const visible=new Set();
const failed=new WeakSet();
let current;
function update(){
 const next=motion.matches||document.hidden ? null : videos.filter(v=>visible.has(v)).at(-1);
 if(next===current)return;
 current?.pause();
 current=next;
 if(!next||failed.has(next))return;
 next.muted=true;
 if(!next.hasAttribute('src'))next.src=next.dataset.src;
 if(next.ended)next.currentTime=0;
 next.play().catch(error=>{
  if(current!==next||error.name==='AbortError')return;
  failed.add(next);
  next.removeAttribute('src');
  next.load();
 });
}
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.intersectionRatio>=.45)visible.add(entry.target);
  else visible.delete(entry.target);
 }
 update();
},{threshold:[0,.45]});
for(const video of videos){
 video.addEventListener('playing',()=>video.setAttribute('data-playing',''));
 video.addEventListener('pause',()=>video.removeAttribute('data-playing'));
 observer.observe(video);
}
motion.addEventListener('change',update);
document.addEventListener('visibilitychange',update);
