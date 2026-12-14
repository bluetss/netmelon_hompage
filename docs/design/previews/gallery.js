// One silent sequence per visible card. Without JS, the posters remain visible.
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const pairs=[...document.querySelectorAll('.demo-pair')];
const visible=new Set();
const failed=new WeakSet();
let current=null;
function update(){
 const pair=pairs.filter(item=>visible.has(item)).at(-1);
 const next=pair&&!motion.matches&&!document.hidden
  ? [...pair.querySelectorAll('video')].find(v=>!v.ended&&!failed.has(v))
  : null;
 if(current===next)return;
 current?.pause();
 current=next;
 if(!next)return;
 next.muted=true;
 if(!next.hasAttribute('src'))next.src=next.dataset.src;
 next.play().catch(error=>{
  if(current!==next||error.name==='AbortError')return;
  failed.add(next);
  next.removeAttribute('src');
  next.load();
  update();
 });
}
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.intersectionRatio>=.45)visible.add(entry.target);
  else visible.delete(entry.target);
 }
 update();
},{threshold:[0,.45]});
for(const pair of pairs){
 for(const video of pair.querySelectorAll('video')){
  video.addEventListener('playing',()=>video.setAttribute('data-playing',''));
  video.addEventListener('pause',()=>video.removeAttribute('data-playing'));
  video.addEventListener('ended',update);
 }
 observer.observe(pair);
}
motion.addEventListener('change',update);
document.addEventListener('visibilitychange',update);
