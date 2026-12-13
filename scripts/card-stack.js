(() => {
  const stack=document.querySelector('.narrative-card-stack');
  if(!stack)return;
  const cards=[...stack.querySelectorAll('.stack-card')];
  const header=document.querySelector('.site-header');
  function update() {
    const top=header?.getBoundingClientRect().height || 76;
    cards.forEach((card,index)=>{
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
