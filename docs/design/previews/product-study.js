(() => {
  const main = document.querySelector('[data-product-study]');
  const variant = main.dataset.productStudy;
  const cards = [...main.querySelectorAll('.product-overview')];
  const list = variant === 'c';
  const track = document.createElement('div');
  track.className = 'demo-track';
  const stage = document.createElement('div');
  stage.className = 'demo-stage';
  const text = document.createElement('div');
  text.className = 'demo-text';
  const device = cards[0].querySelector('.product-demo');
  const rim = device.querySelector('.device-rim');
  const videos = cards.map(card => card.querySelector('video'));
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
  const footer = document.querySelector('.site-footer');
  const top = () => header.getBoundingClientRect().height;
  function seek(i) {
    const y = anchors[i].getBoundingClientRect().top + scrollY - top();
    window.scrollTo({top:y,behavior:'instant'});
    select(i);
  }
  let syncInstall;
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
    let animation;
    function sync() {
      const remaining = track.getBoundingClientRect().bottom;
      const target = scrollY <= 0 || remaining < innerHeight - Math.min(64,footer.offsetHeight / 2) ? slot : dock;
      if (link.parentElement === target) return;
      const from = link.getBoundingClientRect();
      const focused = link === document.activeElement;
      animation?.cancel();
      target.append(link);
      if (focused) link.focus({preventScroll:true});
      if (motion.matches || !link.animate) return;
      const to = link.getBoundingClientRect();
      const x = from.left + from.width/2 - to.left - to.width/2;
      const y = from.top - to.top;
      if (!to.width || Math.abs(y)>innerHeight) return;
      animation = link.animate([
        {transform:'translate('+x+'px,'+y+'px) scaleX('+from.width/to.width+')'},
        {transform:'translate('+x/2+'px,'+y/2+'px) scale(.24)',color:'transparent'},
        {transform:'none'}
      ],{duration:460,easing:'cubic-bezier(.4,0,.2,1)'});
    }
    syncInstall = sync;
    sync();
  }
  function update() {
    syncInstall?.();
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
