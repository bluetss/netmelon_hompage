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
  // Home speech fibres, with four beats per bar and an outgoing accent.
  let lastPaint = 0;
  let palette;
  function refreshPalette() {
    if (!ctx) return;
    const style = getComputedStyle(canvas);
    palette = ['--particle-body','--particle-edge'].map(key=>style.getPropertyValue(key).trim());
    drawVoice(lastPaint);
  }
  function drawVoice(seconds) {
    if (!ctx) return;
    lastPaint = seconds;
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,610,220);
    const beat = seconds*108/60;
    const tau = 2*Math.PI;
    for (const side of [-1,1]) {
      const count = 1800;
      for (let i=0;i<count;i++) {
        const u = i/(count-1);
        const phase = tau*u;
        const strand = (i%41)/40-.5;
        const angle = i*2.39996323 + beat*1.2;
        const time = beat-u*.72;
        const accent = (.5+.5*Math.cos(tau*time))**4;
        const pulse = accent*(.72+.28*Math.cos(tau*time/4));
        const envelope = Math.sin(Math.PI*u)**.85;
        const wave = phase*1.32 - beat*Math.PI/2 + strand*.92 + side*.24;
        const light = .5+.5*Math.cos(wave+strand*5+angle);
        const x = 305+side*(70+235*u+4*envelope*Math.cos(angle));
        const y = 110+envelope*((44+26*pulse)*Math.sin(wave)+
          8*Math.sin(2*wave)+strand*(32+10*pulse)+9*Math.sin(angle));
        const radius = .55+light*.96+.23*pulse;
        ctx.globalAlpha = (.44+.52*light)*(1-u**5);
        ctx.fillStyle = palette[Number(light>.86)];
        ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
      }
    }
  }
  refreshPalette();
  new MutationObserver(refreshPalette).observe(document.documentElement,{attributeFilter:['data-theme']});
  let frame;
  function paintFrame(_, {mediaTime}) {
    frame = undefined;
    if (index!==0 || opening.paused || motion.matches || document.hidden) return;
    drawVoice(mediaTime);
    frame = opening.requestVideoFrameCallback(paintFrame);
  }
  opening.addEventListener('playing',()=>{
    stage.classList.add('played-intro','playing-intro');
    if (frame===undefined) frame = opening.requestVideoFrameCallback?.(paintFrame);
  });
  // Some background renderers defer frame callbacks while media time advances.
  opening.addEventListener('timeupdate',()=>{
    if (index!==0 || motion.matches || opening.paused || document.hidden) return;
    if (Math.abs(opening.currentTime-lastPaint)>.18) drawVoice(opening.currentTime);
  });
  for(const type of ['pause','waiting','ended']){
    opening.addEventListener(type,()=>{
      stage.classList.remove('playing-intro');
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
  stage.append(device,text);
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
