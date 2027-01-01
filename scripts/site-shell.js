// Same published image bindings; defer offscreen screenshots without a new user action.
(() => {
  const images = document.querySelectorAll('img[data-site-src]');
  const load = image => { if(!image.dataset.siteSrc)return; image.src = image.dataset.siteSrc; image.removeAttribute('data-site-src'); };
  if (!('IntersectionObserver' in window)) { images.forEach(load); return; }
  const pending = new Map();
  const stopWhenDone = () => {
    if(pending.size)return;
    observer.disconnect();window.removeEventListener('scroll',checkVisible);window.removeEventListener('resize',checkVisible);
  };
  const checkVisible = () => {
    for(const [target,group] of pending){
      const r=target.getBoundingClientRect();
      if(r.bottom>=-160&&r.top<=innerHeight+160){group.forEach(load);observer.unobserve(target);pending.delete(target);}
    }
    stopWhenDone();
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      for (const image of pending.get(entry.target) || []) load(image);
      pending.delete(entry.target); observer.unobserve(entry.target);
    }
    stopWhenDone();
  }, {rootMargin:'160px'});
  images.forEach(image => {
    // An image without src can have no box yet. Its device frame has the real viewport position.
    const target = image.closest('.app-shot') || image;
    const bounds = target.getBoundingClientRect();
    if (bounds.bottom >= -160 && bounds.top <= innerHeight + 160) load(image);
    else { pending.set(target, [...(pending.get(target) || []), image]); observer.observe(target); }
  });
  if(pending.size){window.addEventListener('scroll',checkVisible,{passive:true});window.addEventListener('resize',checkVisible);}
  else observer.disconnect();
})();

(() => {
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const downloadToggle = document.querySelector(".download-toggle");
  const downloadDropdown = document.querySelector(".download-dropdown");
  if (!header || !menuToggle || !nav) return;
  const english = document.documentElement.lang.startsWith('en');
  const shell = header.querySelector('.shell');
  let width = -1;
  function fitNavigation() {
    header.classList.remove('is-compact');
    if (innerWidth <= 1200) return;
    const children = [...shell.children].filter(el => getComputedStyle(el).display !== 'none');
    const gap = parseFloat(getComputedStyle(shell).columnGap) || 0;
    const needed = children.reduce((sum,el) => sum + Math.max(el.scrollWidth,el.getBoundingClientRect().width),0) + gap*(children.length-1);
    header.classList.toggle('is-compact', needed > shell.clientWidth + 1);
  }
  new ResizeObserver(entries => {
    const next = entries[0].contentRect.width;
    if (Math.abs(next-width) < .5) return;
    width=next;fitNavigation();
  }).observe(shell);
  document.fonts.ready.then(fitNavigation);
  document.addEventListener('site:localized',fitNavigation);

  const route = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  // Detail URLs use the plural /announcements/ while the menu points to /announcement.
  const section = route.replace(/\/announcements\/[^/]+$/, '/announcement');
  if (section === '/announcement' && new URLSearchParams(location.search).get('lang') === 'ko') {
    // A shared Korean link must survive the next page's browser-language detection.
    for (const link of document.querySelectorAll('#announcements a[href], .announcement-back-link, .press-contact a[href]')) {
      const target = new URL(link.href);
      if (target.origin !== location.origin || target.searchParams.has('lang') || target.pathname.startsWith('/en/')) continue;
      target.searchParams.set('lang', 'ko');
      link.href = target.href;
    }
  }
  nav.querySelectorAll('a:not(.lang-link)').forEach(link => {
    const destination = new URL(link.href).pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    const current = destination !== '/' && (section === destination || section.startsWith(destination + '/'));
    link.classList.toggle('is-current', current);
    if (current) link.setAttribute('aria-current', route === destination ? 'page' : 'true');
    else link.removeAttribute('aria-current');
  });


  let installFlight, flightTarget, flightVisibility;
  function finishInstallFlight() {
    installFlight?.cancel();installFlight=null;
    if(flightTarget)flightTarget.style.visibility=flightVisibility;
    flightTarget=null;
  }
  function visibleInstall(inMenu) {
    return [...document.querySelectorAll('a.product-install-action')]
      .filter(el=>el.classList.contains('menu-install')===inMenu)
      .find(el=>{
        const r=el.getBoundingClientRect(),s=getComputedStyle(el);
        return r.width>0&&r.height>0&&s.visibility!=='hidden'&&
          r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
      });
  }
  function moveInstall(from,to) {
    if(!from||!to||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const target=to.getBoundingClientRect();
    if(!target.width||!target.height)return;
    const clone=to.cloneNode(true);
    clone.removeAttribute('id');clone.setAttribute('aria-hidden','true');
    clone.tabIndex=-1;
    const style=getComputedStyle(to);
    for(const property of ['background','color','border','borderRadius','font','letterSpacing','padding','boxShadow'])
      clone.style[property]=style[property];
    Object.assign(clone.style,{position:'fixed',left:target.left+'px',top:target.top+'px',
      width:target.width+'px',height:target.height+'px',display:'inline-flex',
      alignItems:'center',justifyContent:'center',boxSizing:'border-box',margin:'0',
      zIndex:'200',pointerEvents:'none',textDecoration:'none',transformOrigin:'0 0'});
    document.body.append(clone);
    flightTarget=to;flightVisibility=to.style.visibility;to.style.visibility='hidden';
    const animation=clone.animate([
      {transform:'translate('+(from.left-target.left)+'px,'+(from.top-target.top)+'px) scale('+(from.width/target.width)+','+(from.height/target.height)+')'},
      {transform:'translate(0,0) scale(1,1)'}
    ],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});
    installFlight=animation;
    animation.finished.catch(()=>{}).then(()=>{
      clone.remove();
      if(installFlight===animation){to.style.visibility=flightVisibility;flightTarget=null;installFlight=null}
    });
  }
  const closeMenu = () => {
    const wasOpen=header.classList.contains('menu-open');
    const from=wasOpen?visibleInstall(true)?.getBoundingClientRect():null;
    finishInstallFlight();
    header.classList.remove("menu-open");
    document.documentElement.classList.remove("company-menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute('aria-label', english ? 'Open menu' : '메뉴 열기');
    if(wasOpen)moveInstall(from,visibleInstall(false));
  };

  const closeDownloadMenu = () => {
    header.classList.remove("download-open");
    if (downloadToggle) downloadToggle.setAttribute("aria-expanded", "false");
  };

  const closeAllMenus = () => {
    closeMenu();
    closeDownloadMenu();
  };

  menuToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = !header.classList.contains("menu-open");
    if(!isOpen){closeMenu();return;}
    const from=visibleInstall(false)?.getBoundingClientRect();
    finishInstallFlight();
    closeDownloadMenu();
    header.classList.toggle("menu-open", isOpen);
    document.documentElement.classList.toggle("company-menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    moveInstall(from,visibleInstall(true));
    menuToggle.setAttribute('aria-label', isOpen ? (english ? 'Close menu' : '메뉴 닫기') : (english ? 'Open menu' : '메뉴 열기'));
  });

  if (downloadToggle) {
    downloadToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = !header.classList.contains("download-open");
      closeMenu();
      header.classList.toggle("download-open", isOpen);
      downloadToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeAllMenus);
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('.menu-install')) closeMenu();
  });

  if (downloadDropdown) {
    downloadDropdown.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDownloadMenu);
    });
  }

  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest('.web-theme-dialog')) return;
    if (!header.contains(event.target)) closeAllMenus();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1200) closeAllMenus();
  });

  document.addEventListener("keydown", (event) => {
    if (document.querySelector('.web-theme-dialog[open],.site-language-dialog[open]')) return;
    if (event.key === "Escape") {
      const open = header.classList.contains('menu-open');
      closeAllMenus();
      if (open) menuToggle.focus({preventScroll:true});
    }
  });
})();

// One request per explicit opening. Keep the last complete rendering offline.
function filterLanguages(dialog) {
  const query=dialog.querySelector('input').value.trim().normalize('NFC').toLowerCase();
  let count=0;
  for(const row of dialog.querySelectorAll('tbody tr')){
    row.hidden=row.dataset.excluded==='true'||!row.dataset.search.normalize('NFC').toLowerCase().includes(query);
    if(!row.hidden)count++;
  }
  dialog.querySelector('[role=status]').hidden=count>0;
  dialog.querySelector('.language-scroll').scrollTop=0;
}
document.addEventListener('input',event=>{
  if(event.target.matches('#language-options input'))filterLanguages(event.target.closest('dialog'));
});

const voiceLoads = new WeakMap();
async function refreshVoiceList(dialog) {
  if (voiceLoads.has(dialog)) return;
  const controller = new AbortController();
  voiceLoads.set(dialog, controller);
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch('/web-cms/public/voice-policy', {
      credentials:'omit', signal:controller.signal, headers:{Accept:'application/json'}
    });
    if (!response.ok) return;
    const {meaningSample, basicPlayback, advancedPlayback} = await response.json();
    if (![meaningSample,basicPlayback,advancedPlayback].every(Array.isArray) ||
        !meaningSample.length || !basicPlayback.every(c => meaningSample.includes(c)) ||
        !advancedPlayback.every(c => basicPlayback.includes(c))) return;
    const rows = [...dialog.querySelectorAll('tr[data-voice]')];
    if (!rows.some(row => meaningSample.includes(row.dataset.voice))) return;
    for (const row of rows) {
      const code = row.dataset.voice;
      const ko = dialog.lang==='ko';
      const features=[meaningSample,basicPlayback,advancedPlayback].map(list=>list.includes(code));
      row.dataset.excluded=String(!features[0]&&row.cells[1].textContent!=='✓');
      features.forEach((yes,index)=>{
        const cell=row.cells[index+2];
        cell.textContent=yes?'✓':'—';
        cell.setAttribute('aria-label',yes?(ko?'지원':'Supported'):(ko?'미지원':'Unavailable'));
      });
    }
    filterLanguages(dialog);
  } catch {
    // The bundled evidence remains available when offline.
  } finally {
    clearTimeout(timer);
    voiceLoads.delete(dialog);
  }
}

// Bind on the document so a sticky product chapter can move its controls.
document.addEventListener('click',event=>{
  if(!event.target.closest('.language-open'))return;
  const dialog=document.getElementById('language-options');
  if(!dialog)return;
  if(dialog.open)return;
  dialog.querySelector('input').value='';
  filterLanguages(dialog);
  for(const image of dialog.querySelectorAll('img[data-src]')){
    image.src=image.dataset.src;
    delete image.dataset.src;
  }
  dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('.language-scroll').scrollTop=0;
  void refreshVoiceList(dialog);
});
