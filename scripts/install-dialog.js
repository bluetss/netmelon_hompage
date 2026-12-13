(() => {
  const dialog=document.getElementById('app-install-dialog');
  if(!dialog || !dialog.showModal)return;
  let opener, previousOverflow, position, active=false;
  function restore() {
    if(!active)return;
    active=false;
    document.body.style.overflow=previousOverflow || '';
    window.scrollTo({left:position.x,top:position.y,behavior:'instant'});
    if(opener?.isConnected)opener.focus({preventScroll:true});
  }
  function close() { dialog.close(); restore(); }
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a.product-install-action');
    if(!link || dialog.contains(link) || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    if(dialog.open)return;
    opener=link; previousOverflow=document.body.style.overflow;
    position={x:scrollX,y:scrollY}; active=true;
    dialog.showModal(); document.body.style.overflow='hidden';
  });
  dialog.querySelector('.install-dialog-back').addEventListener('click',close);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();
  });
  dialog.addEventListener('close',()=>{
    if(!dialog.open)restore();
  });
})();
