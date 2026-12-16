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
  const languageCard = main.querySelector('#naepopquiz-languages');
  const languages = languageCard.querySelector('.language-open');
  const wave = languageCard.querySelector('.flag-wave');
  document.body.append(languageCard.querySelector('#language-options'));
  stage.append(wave);
  const videos = cards.map(card => card.querySelector('video'));
  const canvas = device.querySelector('.playback-art canvas');
  const ctx = canvas?.getContext('2d');
  // One continuous sheet crosses the stage, independent of the phone bounds.
  const art = canvas.parentElement;
  let lastPaint = 0;
  let ink;
  let columns;
  // Stretch one continuous opacity profile over the curve. No dot or line pattern.
  const profile=document.createElement('canvas');
  profile.width=1;
  profile.height=256;
  const brush=profile.getContext('2d');
  const fade=brush.createLinearGradient(0,0,0,256);
  for(const [at,alpha] of [[0,0],[.22,.04],[.42,.16],[.52,.34],[.6,.24],[.78,.08],[1,0]]){
    fade.addColorStop(at,'rgba(0,0,0,'+alpha+')');
  }
  brush.fillStyle=fade;
  brush.fillRect(0,0,1,256);
  function refreshPalette() {
    const style = getComputedStyle(canvas);
    if (!ctx || !columns) return;
    const palette = ['--particle-body','--particle-edge'].map(key=>style.getPropertyValue(key).trim());
    ink=ctx.createLinearGradient(0,0,canvas.width,0);
    ink.addColorStop(0,palette[1]);
    ink.addColorStop(.28,palette[0]);
    ink.addColorStop(.56,palette[1]);
    ink.addColorStop(.84,palette[0]);
    ink.addColorStop(1,palette[1]);
    ctx.fillStyle=ink;
    drawVoice(lastPaint);
  }
  function drawVoice(seconds) {
    if (!ctx || !ink || stage.dataset.companyStep!=='0') return;
    lastPaint = seconds;
    const w=canvas.width, h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const travel=2*Math.PI*seconds/16;
    for(let x=0;x<w;x++){
      const {phase,base}=columns[x];
      const flow=phase-travel;
      const centre=base+.038*Math.sin(1.32*flow)+.009*Math.sin(2.64*flow+.6);
      const depth=.39+.11*Math.sin(phase*1.34+.23*Math.sin(flow));
      ctx.drawImage(profile,x,h*(centre-depth/2),1,h*depth);
    }
    ctx.globalCompositeOperation='source-in';
    ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='source-over';
  }
  new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect;
    if(!width || !height)return;
    // Soft transitions only need a small backing surface, even on high-DPI screens.
    canvas.width=Math.min(640,Math.ceil(width));
    canvas.height=Math.min(480,Math.ceil(height));
    const compact=matchMedia('(max-width:700px)').matches;
    columns=Array.from({length:canvas.width},(_,i)=>{
      const u=i/(canvas.width-1);
      return {phase:2*Math.PI*u,
        base:compact ? .69+.07*Math.sin(2*Math.PI*u)
          : .49+.275*Math.tanh((u-.395)*6)+.07*Math.sin(2*Math.PI*1.47*u)};
    });
    refreshPalette();
  }).observe(art);
  new MutationObserver(refreshPalette).observe(document.documentElement,{attributeFilter:['data-theme']});
  // The silent film can pause or end independently of the display clock.
  let frame=null;
  let previousTime=null;
  function paintFrame(now) {
    const elapsed=previousTime===null ? 0 : Math.min(now-previousTime,50);
    previousTime=now;
    drawVoice(lastPaint+elapsed/1000);
    frame=requestAnimationFrame(paintFrame);
  }
  function syncWave(active) {
    if (active && ctx) {
      if (frame===null) frame=requestAnimationFrame(paintFrame);
    } else if (frame!==null) {
      cancelAnimationFrame(frame);
      frame=null;
      previousTime=null;
    }
  }
  const copies = cards.map(card => card.querySelector('.product-card-copy'));
  const anchors = [];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = -1;
  let visible = false;
  // Space each lane by one flag per interval. The rest of the cycle is offstage.
  const narrow = matchMedia('(max-width:700px)');
  const flights = [];
  function buildFlights() {
    const mobile = narrow.matches;
    const slots = 8;
    for (const lane of [0,1]) {
      const images = wave.querySelectorAll('[data-lane="'+lane+'"]');
      const interval = lane ? 4100 : 3500;
      const frames = Array.from({length:49},(_,i)=>{
        const t=i/48;
        const u=lane ? 1-t : t;
        const bend=Math.cos(2*Math.PI*u);
        const x=mobile ? (lane ? 89 : 11)+3*bend : -10+120*u;
        const y=mobile ? -12+124*u : (lane ? 82 : 16)+(lane ? -9 : 9)*bend;
        return {offset:t*slots/images.length,transform:`translate(${x}cqw,${y}cqh) rotate(${8*Math.sin(2*Math.PI*u)}deg)`};
      });
      frames.push({...frames.at(-1),offset:1});
      images.forEach((img,i)=>{
        const flight=img.animate(frames,{duration:images.length*interval,iterations:Infinity});
        flight.pause();
        // Start the four speaking languages beside the phone, inside the mask.
        const start = mobile ? (lane ? 1 : 2.5) : .5;
        flight.currentTime=(i+start)*interval;
        flights.push(flight);
      });
    }
  }
  function syncFlags() {
    if (!wave.hidden && !flights.length) buildFlights();
    const moving = !wave.hidden && visible && !document.hidden && !motion.matches;
    for (const flight of flights) {
      if (moving) flight.play();
      else flight.pause();
    }
  }
  narrow.addEventListener('change',()=>{
    for (const flight of flights) flight.cancel();
    flights.length=0;
    syncFlags();
  });
  let current;
  function playback() {
    const next = visible && !document.hidden && !motion.matches ? videos[index] : null;
    syncFlags();
    syncWave(next===videos[0]);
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
  let dockMotion;
  function positionActions(supports, agent) {
    const dock = languages.closest('[data-install-dock]');
    const install = dock?.querySelector('.product-install-action');
    const before = install?.getBoundingClientRect().left;
    dockMotion?.cancel();
    if (!supports && document.activeElement === languages) install?.focus({preventScroll:true});
    languages.hidden = !supports;
    languages.inert = !supports;
    dock?.toggleAttribute('data-agent-actions',agent);
    if (!install || motion.matches || !install.animate) return;
    const dx = before - install.getBoundingClientRect().left;
    if (Math.abs(dx)<1) return;
    // Individual translate leaves the header transfer's transform untouched.
    dockMotion = install.animate([{translate:dx+'px 0'},{translate:'0px 0'}],
      {duration:460,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  motion.addEventListener('change',()=>dockMotion?.cancel());
  function select(active) {
    if (active === index) return;
    index = active;
    const supports = cards[active]===languageCard;
    positionActions(supports,cards[active].id==="naepopquiz-agent");
    wave.hidden = !supports;
    if (supports) {
      for (const img of wave.querySelectorAll('[data-src]')) {
        img.src=img.dataset.src;
        delete img.dataset.src;
      }
    }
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
    const dock = text.querySelector('.product-entry-buttons');
    const slot = document.createElement('span');
    slot.className = 'install-origin';
    const column = document.createElement('div');
    column.className = 'demo-column';
    stage.append(column);
    column.append(text,dock);
    text.querySelectorAll('.product-entry-buttons').forEach(group=>group.remove());
    if(link){
      menu.replaceWith(slot);
      slot.append(link);
      link.classList.add('demo-install');
    }
    dock.setAttribute('data-install-dock','');
    dock.append(languages);
  }
  function update() {
    const headerBottom=top();
    const offset = headerBottom - track.getBoundingClientRect().top;
    // A jump from the home hero can select a step before intersection delivery.
    const bounds=device.getBoundingClientRect();
    const wasVisible=visible;
    visible=bounds.top<innerHeight && bounds.bottom>headerBottom;
    const previous=index;
    const step = anchors[1].offsetTop;
    if (step) select(Math.max(0,Math.min(cards.length-1,Math.round(offset/step))));
    if(previous===index && wasVisible!==visible)playback();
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
  new IntersectionObserver(update).observe(device);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  document.addEventListener('visibilitychange',playback);
  motion.addEventListener('change',playback);
  const hash = anchors.findIndex(a=>'#'+a.id===location.hash);
  if (hash>=0) seek(hash);
  else update();
})();
