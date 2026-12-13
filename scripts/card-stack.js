(() => {
  const stack=document.querySelector('.narrative-card-stack');
  if(!stack)return;
  const cards=[...stack.querySelectorAll('.stack-card')];
  const header=document.querySelector('.site-header');
  function update() {
    const top=header?.getBoundingClientRect().height || 76;
    const products=cards.filter(card=>card.querySelector('.product-card-content'));
    if(products.length) {
      const compact=innerWidth<768;
      const height=Math.max(120,Math.min(...products.map(card=>{
        const copy=card.querySelector('.product-card-copy');
        return innerHeight-top-50-(compact?copy.offsetHeight+24:0);
      })));
      products.forEach(card=>{
        card.style.setProperty('--product-media-height',height+'px');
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
    cards.forEach((card,index)=>{
      const content=card.querySelector('.story-content');
      const artwork=content?.querySelector('.app-shotcase, .studio-shotcase');
      const image=artwork?.querySelector('.app-shot img');
      if(content && artwork && image) {
        const textHeight=content.getBoundingClientRect().height-artwork.getBoundingClientRect().height;
        const frameHeight=artwork.getBoundingClientRect().height-image.getBoundingClientRect().height;
        const bottom=parseFloat(getComputedStyle(card).paddingBottom) || 0;
        card.style.setProperty('--stack-artwork-height', Math.max(48,innerHeight-top-textHeight-frameHeight-bottom-2)+'px');
      }
      card.style.setProperty('--stack-top', Math.min(top, innerHeight-card.offsetHeight)+'px');
      card.style.setProperty('--stack-hold', index < cards.length-1 ? Math.max(0,innerHeight-top)+'px' : '0px');
      card.style.zIndex=String(index+1);
    });
  }
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(update);
    cards.forEach(card=>observer.observe(card));
    if(header)observer.observe(header);
  }
  window.addEventListener('resize',update);
  const homeInstall=stack.querySelector('.home-product-intro .product-install-action');
  if(homeInstall && 'IntersectionObserver' in window) {
    const visibility=new IntersectionObserver(entries=>{
      document.body.classList.toggle('home-install-visible',entries[0].isIntersecting);
    }, {rootMargin:'-76px 0px 0px 0px'});
    visibility.observe(homeInstall);
  }
  stack.querySelectorAll('.product-card-media img').forEach(image=>image.addEventListener('load',update));
  update();
})();
