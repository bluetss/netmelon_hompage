(() => {
  const preview=document.querySelector('.fold-preview');
  if (!preview) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clip=preview.querySelector('video');
  const toggle=preview.querySelector('.fold-toggle');
  const options=preview.querySelectorAll('[data-model-choice]');
  function select(model) {
    preview.dataset.model=model;
    for (const option of options) option.setAttribute('aria-pressed',String(option.dataset.modelChoice===model));
  }
  // Only choose an illustration. Never infer an exact device model from its screen.
  if (/Android/i.test(navigator.userAgent)) select('fold');
  // A segmented viewport is a layout signal, never a reliable handset identifier.
  const segmented=matchMedia('(horizontal-viewport-segments: 2)');
  function setOpen(open) {
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent=open?toggle.dataset.close:toggle.dataset.open;
    preview.classList.toggle('folded',!open);
    preview.querySelector('.fold-lines').inert=!open;
  }
  let chosen=false;
  toggle.addEventListener('click',()=>{chosen=true;setOpen(toggle.getAttribute('aria-expanded')!=='true')});
  for(const option of options) option.addEventListener('click',()=>select(option.dataset.modelChoice));
  const compact=matchMedia('(max-width: 480px)');
  function fit(){if(!chosen)setOpen(segmented.matches||!compact.matches)}
  fit();
  compact.addEventListener('change',fit);
  segmented.addEventListener('change',fit);
  for(const control of document.querySelectorAll('[data-remote]')){
    control.addEventListener('click',()=>{
      const playing=control.parentElement.classList.toggle('playing');
      control.setAttribute('aria-label',playing?control.dataset.pause:control.dataset.play);
    });
  }
  const quiz=document.querySelector('.recall');
  const feedback=quiz.querySelector('p');
  quiz.querySelectorAll('button').forEach((button,i)=>button.addEventListener('click',()=>{
    quiz.querySelector('em').textContent=i?'___':'to go';
    feedback.textContent=i?feedback.dataset.no:feedback.dataset.yes;
  }));
  let visible=false;
  function playback(){
    if (!visible || document.hidden || reduced.matches) {clip.pause();return}
    if(!clip.hasAttribute('src'))clip.src=clip.dataset.clip;
    clip.play().catch(()=>{ /* The poster remains available when autoplay is restricted. */ });
  }
  // A pinned chapter can remain in the viewport behind its successor.
  const next=document.querySelector('#product-watch');
  function syncClip(){
    const rect=preview.getBoundingClientRect();
    const active=rect.top<innerHeight && rect.bottom>0 && next.getBoundingClientRect().top>rect.top;
    if(active!==visible){visible=active;playback()}
  }
  window.addEventListener('scroll',syncClip,{passive:true});
  window.addEventListener('resize',syncClip);
  syncClip();
  const observer=new IntersectionObserver(entries=>{
    for (const entry of entries) {
      entry.target.classList.toggle('in-view',entry.isIntersecting);

    }
  },{threshold:.15});
  document.querySelectorAll('.chapter-scene').forEach(scene=>observer.observe(scene));
  document.addEventListener('visibilitychange',playback);
  reduced.addEventListener('change',playback);
})();