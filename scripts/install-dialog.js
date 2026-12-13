(() => {
  const dialog=document.getElementById('app-install-dialog');
  if(!dialog || !dialog.showModal)return;
  let opener, previousOverflow;
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a.product-install-action');
    if(!link || dialog.contains(link) || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    if(dialog.open)return;
    opener=link; previousOverflow=document.body.style.overflow;
    dialog.showModal(); document.body.style.overflow='hidden';
  });
  dialog.querySelector('.install-dialog-back').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{
    document.body.style.overflow=previousOverflow || '';
    if(opener?.isConnected)opener.focus({preventScroll:true});
  });
})();
