(() => {
  const stack=document.querySelector('[data-company-layout]');
  if(!stack || document.documentElement.hasAttribute('data-ir-reply'))return;
  const guide=stack.querySelector('.creator-layout');
  const compactGuide=matchMedia('(max-width:767px)');
  function collectCards(){
    if(guide){
      guide.parentElement.toggleAttribute('data-company-card',!compactGuide.matches);
      guide.querySelectorAll('.creator-section').forEach(section=>
        section.toggleAttribute('data-company-card',compactGuide.matches));
    }
    return [...stack.querySelectorAll('[data-company-card]')];
  }
  let cards=collectCards();
  // A tall card initially pins below the header. Only after the entry hold
  // do we move its top up far enough to read the bottom before the next card.
  const readingStages=new Map();
  const staged=!stack.matches('.research-main') && ['problem-list','editorial-list','careers','creator-guide','form'].includes(stack.dataset.companyType)
    || stack.hasAttribute('data-product-chapters')
    || !!stack.querySelector('.announcement-layout');
  function positionStages(){
    const offsets=[];
    readingStages.forEach(({anchor,top,hold,bottom},card)=>{
      const offset=Math.min(top, Math.max(bottom,anchor.getBoundingClientRect().top+hold));
      offsets.push([card,offset+'px']);
    });
    for(const [card,value] of offsets){
      if(card.style.getPropertyValue('--stack-top')!==value)card.style.setProperty('--stack-top',value);
    }
  }
  if(staged)window.addEventListener('scroll',positionStages,{passive:true});
  const header=document.querySelector('.site-header');
  document.addEventListener('keydown',event=>{
    if(event.key==='Tab')document.body.classList.add('company-keyboard-navigation');
  },true);
  // Shared by stacked pages and a single stage displaying successive steps.
  function applySurface(card,index) {
    const tone=index%2===0?'base':'alternate';
    if(card.dataset.companyTone!==tone)card.dataset.companyTone=tone;
  }
  function updateStep(){
    const stage=stack.querySelector('[data-company-step]');
    if(stage)applySurface(stage,Number(stage.dataset.companyStep));
  }
  stack.addEventListener('company:step-changed',updateStep);
  updateStep();
  function update() {
    const top=header?.getBoundingClientRect().height || 76;
    // Keep measurement separate from the token used to size the header itself.
    document.documentElement.style.setProperty('--company-header-height',top+'px');
    const visible=cards.filter(card=>card.getClientRects().length && !card.hidden);
    const products=cards.filter(card=>card.querySelector('.product-card-content'));
    if(products.length) {
      const compact=innerWidth<768;
      const height=Math.max(compact?280:320,Math.min(...products.map(card=>{
        const copy=card.querySelector('.product-card-copy');
        return innerHeight-top-50-(compact?copy.offsetHeight+24:0);
      })));
      products.forEach(card=>{
        const media=card.querySelector('.product-card-media');
        const frame=media?.querySelector('.app-shot');
        const image=frame?.querySelector('img');
        if(!frame || !image)return;
        const ratio=(image.naturalWidth || Number(image.getAttribute('width')))/(image.naturalHeight || Number(image.getAttribute('height')));
        if(!Number.isFinite(ratio) || ratio<=0)return;
        const style=getComputedStyle(frame);
        const horizontal=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+parseFloat(style.borderLeftWidth)+parseFloat(style.borderRightWidth);
        const vertical=parseFloat(style.paddingTop)+parseFloat(style.paddingBottom)+parseFloat(style.borderTopWidth)+parseFloat(style.borderBottomWidth);
        const width=Math.max(0,Math.min(media.clientWidth-horizontal,(height-vertical)*ratio));
        frame.style.setProperty('--product-image-width',width+'px');
        frame.style.setProperty('--product-frame-width',(width+horizontal)+'px');
      });
    }
    const room=Math.max(0,innerHeight-top);
    for(const [card,stage] of readingStages){
      if(!visible.includes(card)||card.offsetHeight<=room+1||stage.anchor.nextElementSibling!==card){
        stage.anchor.remove();
        readingStages.delete(card);
      }
    }
    visible.forEach((card,index)=>{
      applySurface(card,index);
      const bottom=Math.min(top,innerHeight-card.offsetHeight);
      const hold=staged && card.offsetHeight>room+1 ? room : 0;
      if(hold){
        let anchor=readingStages.get(card)?.anchor;
        if(!anchor){
          anchor=document.createElement('span');
          anchor.setAttribute('aria-hidden','true');
          anchor.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
          card.before(anchor);
        }
        readingStages.set(card,{anchor,top,hold,bottom});
      }else card.style.setProperty('--stack-top',bottom+'px');
      card.style.setProperty('--stack-hold',(index<visible.length-1 || (card.id==="app-preview" && stack.querySelector(".demo-track")) ? room+hold : 0)+'px');
      card.style.zIndex=String(index+1);
    });
    stack.style.setProperty('--company-final-hold',visible.length ? (room+(readingStages.get(visible.at(-1))?.hold||0))+'px' : '0px');
    stack.classList.add('company-stack-ready');
    positionStages();
  }
  const sizeObserver='ResizeObserver' in window?new ResizeObserver(update):null;
  function observeCards(){sizeObserver?.disconnect();cards.forEach(card=>sizeObserver?.observe(card));if(header)sizeObserver?.observe(header);}
  observeCards();
  function refreshCards(){cards=collectCards();observeCards();update();}
  if(guide)compactGuide.addEventListener('change',refreshCards);
  stack.addEventListener('company:content-updated',refreshCards);
  stack.addEventListener('company:reveal-proposal',event=>{
    const panel=event.target;
    const card=panel.closest('[data-company-card]');
    update();
    const stage=readingStages.get(card);
    if(!stage)return;
    event.preventDefault();
    // Include the sticky entry hold, which scrollIntoView cannot account for.
    const inset=stage.top+16;
    const within=panel.getBoundingClientRect().top-card.getBoundingClientRect().top;
    const top=scrollY+stage.anchor.getBoundingClientRect().top+stage.hold+within-inset;
    window.scrollTo({top,behavior:'instant'});
    positionStages();
  });
  window.addEventListener('resize',update);
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
  // Career view switches and selected creator sections change the readable card height.
  if('MutationObserver' in window)new MutationObserver(update).observe(stack,{subtree:true,attributes:true,attributeFilter:['hidden']});
  document.fonts?.ready.then(update);
  // Keep one install link, including when a CMS refresh replaces its dock.
  const slot=header?.querySelector('.install-origin');
  const link=slot?.querySelector('.product-install-action');
  if(link && !stack.querySelector('#app-preview') && stack.querySelector('[data-install-dock]')) {
    const footer=document.querySelector('.site-footer');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let animation;
    function syncInstall() {
      const dock=stack.querySelector('[data-install-dock]');
      const section=dock?.closest('.demo-track,[data-company-card]');
      const bounds=section?.getBoundingClientRect();
      const atFooter=footer && footer.getBoundingClientRect().top < innerHeight-Math.min(64,footer.offsetHeight/2);
      const inView=bounds && bounds.top<=innerHeight*.5 && bounds.bottom>header.getBoundingClientRect().bottom;
      const target=scrollY>0 && inView && !atFooter ? dock : slot;
      if (link.parentElement === target) return;
      const from = (link.isConnected ? link : slot).getBoundingClientRect();
      const focused = link === document.activeElement;
      animation?.cancel();
      target.insertBefore(link,target.querySelector(".language-open"));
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
    window.addEventListener('scroll',syncInstall,{passive:true});
    window.addEventListener('resize',syncInstall);
    window.addEventListener('pageshow',syncInstall);
    stack.addEventListener('company:content-updated',syncInstall);
    syncInstall();
  }
  const homeInstall=stack.querySelector('.home-product-intro .product-install-action');
  if(homeInstall) {
    const updateHeaderDownload=()=>{
      const bounds=homeInstall.getBoundingClientRect();
      const headerBottom=header?.getBoundingClientRect().bottom || 0;
      document.body.classList.toggle('home-install-visible',bounds.bottom>headerBottom && bounds.top<innerHeight);
    };
    window.addEventListener('scroll',updateHeaderDownload,{passive:true});
    window.addEventListener('resize',updateHeaderDownload);
    if('IntersectionObserver' in window)new IntersectionObserver(updateHeaderDownload).observe(homeInstall);
    updateHeaderDownload();
  }
  stack.querySelectorAll('.product-card-media img').forEach(image=>image.addEventListener('load',update));
  update();
})();
