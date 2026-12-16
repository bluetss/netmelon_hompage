(() => {
  const preview=document.querySelector('.fold-preview');
  if (!preview) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clips=preview.querySelectorAll('video');
  const pages=[...document.querySelectorAll('.device-pages button')];
  const models=[...preview.querySelectorAll('figure')];
  pages.forEach((page,index)=>page.addEventListener('click',()=>{
    preview.scrollTo({left:index*preview.clientWidth,behavior:'instant'});
    playback();
  }));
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
  for(const button of preview.querySelectorAll('.device-turn')){
    const faces=[...button.querySelectorAll('video')];
    const panel=button.querySelector('.hinged-panel');
    const canvas=panel.querySelector('canvas');
    const inner=faces[1];
    canvas.parentElement.style.backgroundImage='url("'+inner.poster+'")';
    let frame,revision=0;
    // Only the moving half needs a copy. Once flat, show the original video.
    function paint(){
      if(inner.readyState<2)return;
      if(canvas.width!==inner.videoWidth/2 || canvas.height!==inner.videoHeight){
        canvas.width=inner.videoWidth/2;
        canvas.height=inner.videoHeight;
      }
      canvas.getContext('2d').drawImage(inner,0,0);
    }
    function turn(automatic=false){
      cancelAnimationFrame(frame);
      button.classList.remove('flat');
      button.classList.add('moving');
      const open=button.classList.toggle('unfolded');
      button.classList.toggle('auto-open',automatic && open);
      button.setAttribute('aria-label',open?button.dataset.close:button.dataset.open);
      const incoming=faces[Number(open)];
      if(incoming.readyState)incoming.currentTime=0;
      playback();
      const motion=panel.getAnimations().find(a=>a.transitionProperty==='transform');
      const turnId=++revision;
      function settle(){
        if(turnId!==revision)return;
        cancelAnimationFrame(frame);
        button.classList.toggle('flat',open);
        button.classList.remove('moving');
      }
      function sync(){
        paint();
        frame=requestAnimationFrame(sync);
      }
      if(motion){
        sync();
        motion.finished.then(settle,settle);
      }else settle();
    }
    button.addEventListener('click',()=>turn());
    faces.forEach((clip,index)=>{
      clip.addEventListener('ended',()=>{
        if(visible && !document.hidden && !reduced.matches &&
           index===Number(button.classList.contains('unfolded')))turn(true);
      });
    });
  }
  function playback(){
    const bounds=preview.getBoundingClientRect();
    const single=preview.scrollWidth>preview.clientWidth+1;
    const current=single?Math.round(preview.scrollLeft/preview.clientWidth):0;
    pages.forEach((page,i)=>{
      page.setAttribute('aria-pressed',String(i===current));
      models[i].inert=single && i!==current;
    });
    for(const clip of clips){
      const button=clip.closest('button');
      const rect=button.getBoundingClientRect();
      const active=clip===button.querySelectorAll('video')[Number(button.classList.contains('unfolded'))];
      const shown=Math.min(rect.right,bounds.right)-Math.max(rect.left,bounds.left)>rect.width/2;
      if(!active || !visible || !shown || document.hidden || reduced.matches){clip.pause();continue}
      if(!clip.hasAttribute('src'))clip.src=clip.dataset.clip;
      if(clip.paused)clip.play().catch(()=>{ /* Keep the captured poster. */ });
    }
  }
  preview.addEventListener('scroll',playback,{passive:true});
  // A pinned chapter can remain in the viewport behind its successor.
  const next=document.querySelector('#product-watch');
  function syncClip(){
    const rect=preview.getBoundingClientRect();
    const active=rect.top<innerHeight && rect.bottom>0 && next.getBoundingClientRect().top>rect.top;
    if(active!==visible){visible=active;playback()}
  }
  window.addEventListener('scroll',syncClip,{passive:true});
  window.addEventListener('resize',()=>{syncClip();playback()});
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