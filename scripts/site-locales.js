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
  const menu = document.createElement('select');
  menu.className = 'lang-link';
  menu.dir = 'auto';
  menu.setAttribute('aria-label', english ? 'Language' : '언어');
  const names = {ku:'کوردی', wuu:'吴语', yue:'粵語', brx:'बड़ो', doi:'डोगरी', mni:'মৈতৈলোন্', kok:'कोंकणी', bho:'भोजपुरी',
    mai:'मैथिली', la:'Latina', 'zh-Hans':'简体中文', 'zh-Hant':'繁體中文'};
  for (const tag of ['ko','en',...Object.keys(catalog)]) {
    const option = new Option(names[tag] || new Intl.DisplayNames([tag], {type:'language'}).of(tag), tag);
    option.lang = tag;
    option.selected = tag === code;
    menu.add(option);
  }
  menu.addEventListener('change', () => {
    const destination = menu.value;
    const switchRoute = english ? destination === 'ko' : destination !== 'ko';
    const url = new URL(switchRoute ? link.href : current.href);
    url.hash = current.hash;
    if (destination === 'ko' || destination === 'en') url.searchParams.delete('lang');
    else url.searchParams.set('lang', destination);
    if (url.href === location.href) location.reload();
    else location.assign(url);
  });
  window.addEventListener('pageshow', () => { menu.value = document.body.lang || (english ? 'en' : 'ko'); });
  link.replaceWith(menu);
  const install=document.querySelector('a.product-install-action');
  if(install){
    const action=install.cloneNode(true);
    action.className='product-install-action menu-install';
    action.removeAttribute('id');
    action.removeAttribute('data-company-action');
    menu.after(action);
  }
  if (!catalog[code]) return;

  const attributes = ['title','aria-label','placeholder','alt'];
  const ignored = 'script,style,code,pre,noscript,svg,[contenteditable],select.lang-link,[translate=no]';
  const translated = new WeakMap();
  function apply(messages) {
    menu.value = code;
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
    if (title) visit(title);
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
    menu.value = 'en';
    const message = document.createElement('p');
    message.setAttribute('role','alert');
    message.textContent = 'Could not load this language. Select it again to retry.';
    menu.after(message);
    console.error(error);
  });
})();
