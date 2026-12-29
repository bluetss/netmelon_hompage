// The paired Korean/English routes remain the CMS and form contracts.
// Only published copy is matched; no form values are read or sent for translation.
(() => {
  const link = document.querySelector('a.lang-link');
  if (!link) return;
  const catalog = JSON.parse(document.currentScript.dataset.locales);
  const english = document.documentElement.lang.startsWith('en');
  const current = new URL(location.href);
  const requested = current.searchParams.get('lang');
  const code = english && Object.hasOwn(catalog, requested) ? requested : english ? 'en' : 'ko';

  const menu=document.createElement('button');menu.type='button';
  menu.className='lang-link';menu.setAttribute('aria-haspopup','dialog');
  menu.setAttribute('aria-label',english?'Choose language':'언어 선택');
  const tags=['ko','en',...Object.keys(catalog)];
  const names={ku:'کوردی',wuu:'吴语',yue:'粵語',brx:'बड़ो',doi:'डोगरी',mni:'মৈতৈলোন্',kok:'कोंकणी',bho:'भोजपुरी',mai:'मैथिली',la:'Latina','zh-Hans':'简体中文','zh-Hant':'繁體中文'};
  const name=tag=>names[tag]||new Intl.DisplayNames([tag],{type:'language'}).of(tag);
  menu.textContent=name(code);
  const dialog=document.createElement('dialog');dialog.className='site-language-dialog';
  const top=document.createElement('header'),heading=document.createElement('h2'),close=document.createElement('button');
  heading.textContent=english?'Choose language':'언어 선택';heading.id='site-language-title';
  dialog.setAttribute('aria-labelledby',heading.id);
  close.type='button';close.textContent='×';close.setAttribute('aria-label',english?'Close':'닫기');
  top.append(heading,close);
  const search=document.createElement('input');search.type='search';
  search.placeholder=english?'Search languages':'언어 검색';search.setAttribute('aria-label',search.placeholder);
  const list=document.createElement('div');list.className='site-language-options';
  const display=new Intl.DisplayNames([code],{type:'language'});
  for(const tag of tags){
    const option=document.createElement('button');option.type='button';option.lang=tag;
    option.textContent=name(tag);option.dataset.language=tag;
    option.setAttribute('aria-pressed',String(tag===code));
    option.dataset.search=(name(tag)+' '+display.of(tag)+' '+new Intl.DisplayNames(['en'],{type:'language'}).of(tag)+' '+tag).normalize('NFC').toLowerCase();
    option.addEventListener('click',()=>{
      try{localStorage.setItem('netmelon-language',tag)}catch{}
      const target=new URL(english?(tag==='ko'?link.href:current.href):(tag==='ko'?current.href:link.href));
      // The guide updates the selected section with history.replaceState.
      target.hash=location.hash;target.searchParams.set('lang',tag);
      if(target.href===location.href)dialog.close();else location.assign(target);
    });
    list.append(option);
  }
  const empty=document.createElement('p');empty.hidden=true;empty.setAttribute('role','status');
  empty.textContent=english?'No matching languages.':'일치하는 언어가 없습니다.';
  search.addEventListener('input',()=>{
    const query=search.value.trim().normalize('NFC').toLowerCase();let count=0;
    for(const option of list.children){option.hidden=!option.dataset.search.includes(query);if(!option.hidden)count++}
    empty.hidden=count!==0;
  });
  dialog.append(top,search,list,empty);document.body.append(dialog);
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener('close',()=>menu.focus({preventScroll:true}));
  menu.addEventListener('click',()=>{
    dialog.showModal();search.value='';search.dispatchEvent(new Event('input'));search.focus();
  });

  const theme=document.createElement('button');theme.type='button';
  theme.className='web-theme-trigger site-theme-trigger';theme.setAttribute('data-theme-open','');
  theme.setAttribute('aria-haspopup','dialog');
  theme.setAttribute('aria-label',english?'Theme':'화면 테마');
  link.before(theme);
  link.replaceWith(menu);

  const install=document.querySelector('a.product-install-action');
  if(install){
    const action=install.cloneNode(true);action.classList.add('menu-install');
    action.removeAttribute('id');action.setAttribute('data-company-action','primary');menu.after(action);
  }
  if (!catalog[code]) return;

  const attributes = ['title','aria-label','placeholder','alt'];
  const ignored = 'script,style,code,pre,noscript,svg,[contenteditable],button.lang-link,.site-language-dialog,[translate=no]';
  const translated = new WeakMap();
  function apply(messages) {
    menu.textContent=name(code);
    function replace(node, key) {
      const text = key ? node.getAttribute(key) : node.data;
      if (!text || translated.get(node)?.[key] === text) return;
      const source = text.trim().replace(/\s+/g, ' ');
      if (!Object.hasOwn(messages, source)) return;
      const value = text.replace(text.trim(), () => messages[source]);
      if (value === text) return;
      translated.set(node, {...translated.get(node), [key]:value});
      if (key) node.setAttribute(key,value);
      else node.data = value;
    }
    function visit(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.parentElement?.closest(ignored + ',textarea')) replace(node,'');
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE || node.closest(ignored)) return;
      // Options without an explicit value otherwise submit their translated label.
      if (node.matches('option:not([value])')) node.setAttribute('value', node.value);
      if (node.matches('a[href]:not([download])')) {
        if (!node.href) return;
        const url = new URL(node.href);
        if (url.origin === location.origin && url.pathname === '/install' && url.searchParams.get('lang') === 'en') {
          url.pathname = '/en/install';
        }
        if (url.origin === location.origin && /^\/en(?:\/|$)/.test(url.pathname)
            && !node.getAttribute('href').startsWith('#') && url.searchParams.get('lang') !== code) {
          url.searchParams.set('lang',code);
          node.href = url.href;
        }
      }
      for (const attr of attributes) replace(node,attr);
      for (const child of node.childNodes) visit(child);
    }
    document.body.lang = code;
    document.body.dir = ['ar','he','fa','ur','ku'].includes(code) ? 'rtl' : 'ltr';
    visit(document.body);
    const dialog = document.getElementById('language-options');
    if (dialog) {
      const languages = new Intl.DisplayNames([code], {type:'language'});
      const countries = new Intl.DisplayNames([code], {type:'region'});
      for (const item of dialog.querySelectorAll('[data-language]')) {
        const target = item.querySelector('th') || item;
        const label = [...target.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.data.trim());
        const name = languages.of(item.dataset.language);
        if (label) label.data = name;
        const terms = [name];
        for (const flag of item.querySelectorAll('[data-region]')) {
          flag.title = flag.alt = countries.of(flag.dataset.region.toUpperCase());
          terms.push(flag.alt);
        }
        if (item.dataset.search) item.dataset.search += ' ' + terms.join(' ');
      }
    }
    for (const el of document.querySelectorAll('dialog[lang="en"]')) el.lang = code;
    if (messages.Language) menu.setAttribute('aria-label',messages.Language);
    const title = document.querySelector('title');
    // Tab managers can add a prefix before the catalog loads. Translate only
    // the published title, keeping the prefix and any page-specific title.
    const published = document.querySelector('meta[property="og:title"]')?.content;
    if (published && document.title.endsWith(' '+published) &&
        !Object.hasOwn(messages,document.title) && Object.hasOwn(messages,published)) {
      document.title = document.title.slice(0,-published.length) + messages[published];
    } else if (title) visit(title);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'childList') record.addedNodes.forEach(visit);
        else if (record.type === 'attributes') {
          if (!record.target.closest(ignored)) replace(record.target,record.attributeName);
        } else visit(record.target);
      }
    }).observe(document.body, {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
    delete document.documentElement.dataset.languageLoading;
    document.dispatchEvent(new Event('site:localized'));
    document.querySelector('[data-company-layout]')?.dispatchEvent(new Event('company:content-updated'));
  }
  (window.siteLanguageReady || fetch(catalog[code]).then(response => {
    if (!response.ok) throw Error('Language unavailable');
    return response.json();
  })).then(apply).catch(error => {
    delete document.documentElement.dataset.languageLoading;
    menu.textContent=name('en');
    const message = document.createElement('p');
    message.setAttribute('role','alert');
    message.textContent = 'Could not load this language. Select it again to retry.';
    menu.after(message);
    console.error(error);
  });
})();
