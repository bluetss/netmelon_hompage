(() => {
  const main = document.querySelector('[data-product-study]');
  const variant = main.dataset.productStudy;
  const cards = [...main.querySelectorAll('.product-overview')];
  const list = variant === 'c';
  const track = document.createElement('div');
  track.className = 'demo-track';
  track.style.setProperty('--demo-travel',String(cards.length-1));
  const stage = document.createElement('div');
  stage.className = 'demo-stage';
  const text = document.createElement('div');
  text.className = 'demo-text';
  const device = cards[0].querySelector('.product-demo');
  const rim = device.querySelector('.device-rim');
  const videos = cards.map(card => card.querySelector('video'));
  const opening = videos[0];
  const canvas = device.querySelector('.playback-art canvas');
  const ctx = canvas?.getContext('2d');
  // One continuous sheet crosses the stage, independent of the phone bounds.
  const art = canvas.parentElement;
  let lastPaint = 0;
  let palette;
  let compact;
  function refreshPalette() {
    const style = getComputedStyle(canvas);
    palette = ['--particle-body','--particle-edge'].map(key=>style.getPropertyValue(key).trim());
    drawVoice(lastPaint);
  }
  function drawVoice(seconds) {
    if (!ctx || !palette || stage.dataset.companyStep!=='0') return;
    lastPaint = seconds;
    const w=canvas.width, h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const tau=2*Math.PI;
    const beat=seconds*108/60;
    const drift=beat*tau/16;
    const pulse=(.5+.5*Math.cos(beat*tau))**3;
    const layers=compact?36:56;
    const samples=compact?96:180;
    const ink=ctx.createLinearGradient(0,0,w,0);
    ink.addColorStop(0,palette[1]);
    ink.addColorStop(.28,palette[0]);
    ink.addColorStop(.56,palette[1]);
    ink.addColorStop(.84,palette[0]);
    ink.addColorStop(1,palette[1]);
    ctx.strokeStyle=ink;
    ctx.fillStyle=ink;
    // Project a twisted ribbon. Adjacent fibres meet at the folds.
    for(let j=0;j<layers;j++){
      const v=j/(layers-1);
      const z=2*v-1;
      const shine=.5+.5*Math.cos(8*v-drift*2);
      ctx.beginPath();
      for(let i=0;i<=samples;i++){
        const u=i/samples;
        const phase=tau*u;
        const fold=phase*1.34-drift+z*.72;
        const width=(.15+.018*pulse)*Math.sin(fold)+.04*Math.cos(phase*2+drift);
        const centre=compact
          ? .69+.116*Math.sin(phase*.88+drift*.6)
          : .49+.29*Math.tanh((u-.395)*6)+.105*Math.sin(phase*1.47+drift*.65);
        const y=h*(centre+width*z+.044*Math.sin(phase*2.3+v*3-drift*1.5));
        const x=w*u;
        ctx.lineTo(x,y);
        if((i+3*j)%5===0){
          const size=(.65+shine*1.25)*Math.min(1.6,w/850+.45);
          ctx.globalAlpha=.35+.5*shine;
          ctx.fillRect(x,y,size,size);
        }
      }
      ctx.lineWidth=Math.max(.75,w/1600)*(.75+shine*.65);
      ctx.globalAlpha=.12+.27*shine;
      ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect;
    if(!width || !height)return;
    const scale=Math.min(devicePixelRatio,2,2200/width,2000/height);
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(height*scale);
    compact=matchMedia('(max-width:700px)').matches;
    refreshPalette();
  }).observe(art);
  new MutationObserver(refreshPalette).observe(document.documentElement,{attributeFilter:['data-theme']});
  let frame;
  function paintFrame(_, {mediaTime}) {
    frame = undefined;
    if (index!==0 || opening.paused || motion.matches || document.hidden) return;
    drawVoice(mediaTime);
    frame = opening.requestVideoFrameCallback(paintFrame);
  }
  opening.addEventListener('playing',()=>{
    if (frame===undefined) frame = opening.requestVideoFrameCallback?.(paintFrame);
  });
  // Some background renderers defer frame callbacks while media time advances.
  opening.addEventListener('timeupdate',()=>{
    if (index!==0 || motion.matches || opening.paused || document.hidden) return;
    if (Math.abs(opening.currentTime-lastPaint)>.18) drawVoice(opening.currentTime);
  });
  for(const type of ['pause','waiting','ended']){
    opening.addEventListener(type,()=>{
      if (frame!==undefined) opening.cancelVideoFrameCallback(frame);
      frame = undefined;
    });
  }
  const copies = cards.map(card => card.querySelector('.product-card-copy'));
  const anchors = [];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = -1;
  let visible = false;
  let current;
  function playback() {
    const next = visible && !document.hidden && !motion.matches ? videos[index] : null;
    if (current === next) return;
    current?.pause();
    current = next;
    if (!next) return;
    if (!next.hasAttribute('src')) next.src = next.dataset.src;
    if (next.ended) next.currentTime = 0;
    next.play().catch(error => {
      if (current !== next || error.name === 'AbortError') return;
      next.removeAttribute('src');
      next.load();
    });
  }
  function select(active) {
    if (active === index) return;
    index = active;
    stage.dataset.companyStep = String(active);
    main.dispatchEvent(new Event('company:step-changed'));
    copies.forEach((copy,i) => {
      const on = active === i;
      copy.classList.toggle('selected',on);
      if (list) {
        copy.querySelector('button').setAttribute('aria-expanded',String(on));
        copy.querySelector('.demo-detail').inert = !on;
      } else copy.inert = !on;
      videos[i].classList.toggle('selected',on);
      videos[i].setAttribute('aria-hidden',String(!on));
    });
    playback();
  }
  const header = document.querySelector('.site-header');
  const top = () => header.getBoundingClientRect().height;
  function seek(i) {
    const y = anchors[i].getBoundingClientRect().top + scrollY - top();
    window.scrollTo({top:y,behavior:'instant'});
    select(i);
  }
  function connectInstall() {
    const link = text.querySelector('.product-install-action');
    const menu = header.querySelector('.download-menu');
    const dock = link.parentElement;
    const slot = document.createElement('span');
    slot.className = 'install-origin';
    const column = document.createElement('div');
    column.className = 'demo-column';
    stage.append(column);
    column.append(text,dock);
    text.querySelectorAll('.product-entry-buttons').forEach(group=>group.remove());
    menu.replaceWith(slot);
    slot.append(link);
    link.classList.add('demo-install');
    dock.setAttribute('data-install-dock','');
  }
  function update() {
    const offset = top() - track.getBoundingClientRect().top;
    const step = anchors[1].offsetTop;
    if (step) select(Math.max(0,Math.min(cards.length-1,Math.round(offset/step))));
  }
  cards[0].before(track);
  cards.forEach((card,i) => {
    const anchor = document.createElement('div');
    anchor.className = 'demo-anchor';
    anchor.id = card.id;
    anchor.style.setProperty('--i',i);
    anchors.push(anchor);
    track.append(anchor);
    const copy = copies[i];
    if (list) {
      const title = copy.querySelector('h1,h2');
      const button = document.createElement('button');
      const detail = document.createElement('div');
      detail.className = 'demo-detail';
      detail.id = 'demo-'+i;
      button.textContent = title.textContent;
      button.setAttribute('aria-controls',detail.id);
      button.addEventListener('click',()=>seek(i));
      title.replaceChildren(button);
      while (title.nextSibling) detail.append(title.nextSibling);
      copy.append(detail);
    }
    text.append(copy);
    rim.append(videos[i]);
    card.remove();
  });
  stage.append(art,device,text);
  track.append(stage);
  if (variant === 'a') connectInstall();
  main.dispatchEvent(new Event('company:content-updated'));
  select(0);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    playback();
  }).observe(device);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  document.addEventListener('visibilitychange',playback);
  motion.addEventListener('change',playback);
  const hash = anchors.findIndex(a=>'#'+a.id===location.hash);
  if (hash>=0) seek(hash);
  else update();
})();
