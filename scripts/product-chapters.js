(() => {
  const preview=document.querySelector('.fold-preview');
  if (!preview) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clips=preview.querySelectorAll('video');
  function setupGallery(preview,onChange){
    const pages=[...preview.parentElement.querySelectorAll('.device-pages button')];
    const models=[...preview.querySelectorAll('figure')];
    let slideFrame;
    function stopSlide(){
      cancelAnimationFrame(slideFrame);
      preview.classList.remove('sliding');
    }
    function select(index){
      cancelAnimationFrame(slideFrame);
      const start=preview.scrollLeft;
      const distance=index*preview.clientWidth-start;
      const duration=reduced.matches || Math.abs(distance)<1 ? 0 : 520;
      const began=performance.now();
      preview.classList.add('sliding');
      function advance(now){
        const t=duration?Math.min(1,Math.max(0,(now-began)/duration)):1;
        preview.scrollLeft=start+distance*(t*t*(3-2*t));
        if(t<1)slideFrame=requestAnimationFrame(advance);
        else{
          stopSlide();
          update();
          preview.dispatchEvent(new Event("devicechange"));
        }
      }
      advance(began);
    }
    preview.addEventListener('wheel',stopSlide,{passive:true});
    pages.forEach((page,index)=>page.addEventListener('click',()=>select(index)));
    // Native scrolling handles touch and trackpads. Capture a mouse only after
    // horizontal intent is clear, leaving clicks available for the controls.
    let drag;
    preview.addEventListener('pointerdown',event=>{
      stopSlide();
      if(event.pointerType!=='mouse'||event.button!==0)return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:preview.scrollLeft};
    });
    preview.addEventListener('pointermove',event=>{
      if(event.pointerId!==drag?.id)return;
      const dx=drag.x-event.clientX;
      if(!drag.active){
        if(Math.abs(dx)<8 || Math.abs(dx)<Math.abs(event.clientY-drag.y))return;
        drag.active=true;
        preview.setPointerCapture(drag.id);
        preview.classList.add('dragging');
      }
      preview.scrollLeft=drag.left+dx;
    });
    function endDrag(event){
      if(event.pointerId!==drag?.id)return;
      const start=drag;
      drag=null;
      if(!start.active)return;
      const delta=event.type==='pointerup'?start.x-event.clientX:0;
      const step=Math.abs(delta)>=Math.min(64,preview.clientWidth*.15)?Math.sign(delta):0;
      const index=Math.round(start.left/preview.clientWidth)+step;
      select(Math.max(0,Math.min(models.length-1,index)));
      preview.classList.remove('dragging');
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])preview.addEventListener(type,endDrag);
    preview.addEventListener('keydown',event=>{
      if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return;
      event.preventDefault();
      const index=event.key==='ArrowLeft'?0:1;
      select(index);
      preview.focus({preventScroll:true});
    });
    function update(){
      const current=Math.round(preview.scrollLeft/preview.clientWidth);
      pages.forEach((page,i)=>{
        page.setAttribute('aria-pressed',String(i===current));
        models[i].inert=i!==current;
      });
      onChange();
    }
    preview.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',()=>{stopSlide();update()});
    update();
  }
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
    function turn(){
      cancelAnimationFrame(frame);
      button.classList.remove('flat');
      button.classList.add('moving');
      const open=button.classList.toggle('unfolded');
      button.setAttribute('aria-label',open?button.dataset.close:button.dataset.open);
      const incoming=faces[Number(open)];
      // Returning to the cover keeps the training visible after the launch intro.
      if(incoming.readyState)incoming.currentTime=open?0:3;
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
           index===Number(button.classList.contains('unfolded')))turn();
      });
    });
  }
  function playback(){
    const bounds=preview.getBoundingClientRect();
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
  setupGallery(preview,playback);
  const watch=document.querySelector('.watch-preview');
  const watchCard=document.querySelector('#product-watch');
  const car=document.querySelector('#product-car');
  const tablet=document.querySelector('#product-tablet');
  const room=document.querySelector('#product-room');
  const footer=document.querySelector('.site-footer');
  const capturedScenes=[...document.querySelectorAll('video[data-recording]')];
  const roomFilm=room.querySelector('.room-film');
  const tabletFilm=tablet.querySelector('.tablet-film');
  const carFilm=car.querySelector('.car-film');
  const watchFilms=watch.querySelectorAll('.watch-film');
  function syncFilm(video,active){
    if(!active || document.hidden || reduced.matches){
      video.pause();
      return;
    }
    if(!video.hasAttribute('src'))video.src=video.dataset.clip;
    if(video.paused)video.play().catch(()=>{ /* Leave the recorded poster visible. */ });
  }
  // Pinned cards stay in the viewport after the next chapter covers them.
  function syncClip(){
    const rect=preview.getBoundingClientRect();
    const watchTop=watchCard.getBoundingClientRect().top;
    const carTop=car.getBoundingClientRect().top;
    const roomTop=room.getBoundingClientRect().top;
    const mid=innerHeight*.5;
    for(const video of watchFilms){
      syncFilm(video,watchTop<=mid && carTop>mid && !video.closest('figure').inert);
    }
    const tabletTop=tablet.getBoundingClientRect().top;
    syncFilm(carFilm,carTop<=mid && tabletTop>mid);
    syncFilm(tabletFilm,tabletTop<=mid && roomTop>mid);
    for(const film of capturedScenes){
      const card=film.closest('.product-chapter');
      const next=card.nextElementSibling;
      const active=next ? next.getBoundingClientRect().top>mid
        : !footer || footer.getBoundingClientRect().top>=innerHeight-Math.min(64,footer.offsetHeight);
      syncFilm(film,card.getBoundingClientRect().top<=mid && active);
    }
    const inRoom=roomTop<=mid && room.nextElementSibling.getBoundingClientRect().top>mid;
    if(room.classList.contains('room-active')!==inRoom)room.classList.toggle('room-active',inRoom);
    syncFilm(roomFilm,inRoom);
    const active=rect.top<innerHeight && rect.bottom>0 && watchTop>rect.top;
    if(active!==visible){visible=active;playback()}
  }
  setupGallery(watch,syncClip);
  document.addEventListener('visibilitychange',syncClip);
  reduced.addEventListener('change',syncClip);
  window.addEventListener('scroll',syncClip,{passive:true});
  window.addEventListener('resize',syncClip);
  syncClip();
  document.addEventListener('visibilitychange',playback);
  reduced.addEventListener('change',playback);
})();