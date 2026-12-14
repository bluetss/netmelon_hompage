for(const gallery of document.querySelectorAll('.app-gallery')){
 function restore(frame){
  frame.querySelector('video')?.remove();
  frame.querySelector('img').hidden=false;
  const play=frame.querySelector('.play-scene');
  if(play)play.hidden=false;
 }
 gallery.addEventListener('click',event=>{
  const play=event.target.closest('[data-clip]');
  if(play){
   const frame=play.closest('[data-frame]');
   const poster=frame.querySelector('img');
   const video=document.createElement('video');
   video.controls=video.playsInline=video.muted=true;
   video.preload='none';
   video.poster=poster.src;
   video.setAttribute('aria-label',poster.alt);
   video.src=play.dataset.clip;
   poster.hidden=play.hidden=true;
   poster.after(video);
   video.addEventListener('ended',()=>{restore(frame);play.focus({preventScroll:true})});
   video.play().catch(()=>{
    if(!video.isConnected)return;
    restore(frame);
    play.textContent=document.documentElement.lang.startsWith('ko')?'영상 다시 시도':'Retry video';
   });
   return;
  }
  const button=event.target.closest('[data-scene]');
  if(!button||button.getAttribute('aria-pressed')==='true')return;
  for(const item of gallery.querySelectorAll('[data-scene]')){
   item.setAttribute('aria-pressed',String(button===item));
  }
  for(const frame of gallery.querySelectorAll('[data-frame]')){
   frame.hidden=frame.dataset.frame!==button.dataset.scene;
   if(frame.hidden)restore(frame);
   else {
    const img=frame.querySelector('img');
    if(img.dataset.poster){
     img.src=img.dataset.poster;
     delete img.dataset.poster;
    }
   }
  }
 });
}
