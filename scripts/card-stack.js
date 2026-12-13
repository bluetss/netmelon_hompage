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
        return innerHeight-top-42-(compact?copy.offsetHeight+24:0);
      })));
      products.forEach(card=>card.style.setProperty('--product-media-height',height+'px'));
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
  update();
})();
