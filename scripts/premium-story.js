// Only the currently uncovered card plays. No timers or background requests.
(() => {
 const story=document.querySelector('[data-premium-story]');if(!story)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cards=[...story.querySelectorAll('[data-company-card]')],films=[...story.querySelectorAll('[data-premium-film]')];
 const userPaused=new WeakSet(),labels=document.documentElement.lang.startsWith('ko')?['재생','일시정지']:['Play','Pause'];
 function activeCard(){
  const mid=innerHeight*.5;let active;
  for(const card of cards){const b=card.getBoundingClientRect();if(b.top<=mid&&b.bottom>mid)active=card;}
  const footer=document.querySelector('.site-footer');if(footer?.getBoundingClientRect().top<mid)return null;
  return active;
 }
 function sync(){
  const active=activeCard();
  for(const film of films){
   if(document.hidden||reduced.matches||!active?.contains(film)||userPaused.has(film)){film.pause();continue;}
   if(!film.hasAttribute('src'))film.src=film.dataset.premiumFilm;
   if(film.paused)film.play().catch(()=>{ /* The real captured poster remains available. */ });
  }
 }
 for(const film of films){
  const button=film.parentElement.querySelector('.premium-film-toggle'),label=button.querySelector('[data-film-label]');
  button.hidden=false;
  const update=()=>{label.textContent=labels[Number(!film.paused)];button.setAttribute('aria-label',labels[Number(!film.paused)]);};
  film.addEventListener('play',update);film.addEventListener('pause',update);
  button.addEventListener('click',()=>{
   if(!film.paused){userPaused.add(film);film.pause();}
   else{userPaused.delete(film);if(!film.hasAttribute('src'))film.src=film.dataset.premiumFilm;film.play().catch(update);}
  });
  update();
 }
 window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);
 window.addEventListener('pageshow',sync);document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);sync();
})();
