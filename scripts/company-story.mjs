function mount(root){
  const history=root.querySelector('.company-history-list');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function update(){
    const height=Math.max(1,innerHeight);
    const b=history.getBoundingClientRect();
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
