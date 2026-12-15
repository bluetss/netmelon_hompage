(() => {
  const stack=document.querySelector('[data-company-layout]');
  if(!stack)return;
  let cards=[...stack.querySelectorAll('[data-company-card]')];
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
    visible.forEach((card,index)=>{
      applySurface(card,index);
      card.style.setProperty('--stack-top', Math.min(top, innerHeight-card.offsetHeight)+'px');
      card.style.setProperty('--stack-hold', index < visible.length-1 ? Math.max(0,innerHeight-top)+'px' : '0px');
      card.style.zIndex=String(index+1);
    });
    stack.style.setProperty('--company-final-hold',visible.length ? Math.max(0,innerHeight-top)+'px' : '0px');
    stack.classList.add('company-stack-ready');
  }
  const sizeObserver='ResizeObserver' in window?new ResizeObserver(update):null;
  function observeCards(){sizeObserver?.disconnect();cards.forEach(card=>sizeObserver?.observe(card));if(header)sizeObserver?.observe(header);}
  observeCards();
  stack.addEventListener('company:content-updated',()=>{cards=[...stack.querySelectorAll('[data-company-card]')];observeCards();update();});
  window.addEventListener('resize',update);
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
  // Career view switches and selected creator sections change the readable card height.
  if('MutationObserver' in window)new MutationObserver(update).observe(stack,{subtree:true,attributes:true,attributeFilter:['hidden']});
  document.fonts?.ready.then(update);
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
