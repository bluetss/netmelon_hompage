export function groupEvents(snapshot, locale) {
  if (snapshot.locale !== locale || !Array.isArray(snapshot.events) || !snapshot.events.length ||
      snapshot.events.length > 200) throw Error('Invalid timeline');
  const years = new Map();
  for (const event of snapshot.events) {
    if (event.visible !== true || typeof event.year !== "string" || typeof event.month !== "string" || !/^[1-9][0-9]{3}$/.test(event.year) ||
        !/^([1-9]|1[0-2])?$/.test(event.month) || typeof event.text !== 'string' ||
        !event.text.trim()) throw Error('Invalid milestone');
    if (!years.has(event.year)) years.set(event.year, []);
    years.get(event.year).push(event);
  }
  return [...years].sort(([a], [b]) => Number(a) - Number(b));
}

function mount(list) {
  const locale = document.documentElement.lang.startsWith('en') ? 'en' : 'ko';
  const en = locale === 'en';
  const element = (tag, className, value) => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = value;
    return node;
  };
  const key = 'netmelon:company-history:v1:' + locale;
  function render(snapshot, source) {
    const groups = groupEvents(snapshot, locale);
    const rows = groups.map(([year, events], index) => {
      const row = document.createElement('li');
      row.style.setProperty('--history-delay', Math.min(5,index)*80+'ms');
      const label = element('time','year',year);
      label.dateTime = year;
      const entries = element('div','history-events','');
      for (const event of events) {
        const text = element('p','',event.text);
        if (event.month) {
          const month = element('time','',new Intl.DateTimeFormat(locale,{month:'short'}).format(new Date(2000,Number(event.month)-1,1)));
          month.dateTime = year+'-'+event.month.padStart(2,'0');
          text.prepend(month);
        }
        entries.append(text);
      }
      row.append(label,entries);
      return row;
    });
    list.replaceChildren(...rows);
    list.dataset.source = source;
    list.dataset.version = snapshot.sourceVersionId || '';
  }

  function restore(sample) {
    if (!sample) {
      try {
        const stored = localStorage.getItem(key);
        if (stored) {
          render(JSON.parse(stored), 'last-public');
          return;
        }
      } catch { /* Storage may be disabled or contain an invalid snapshot. */ }
    }
    const prior = document.querySelector('#prior-history');
    if (prior?.content.querySelector('li')) {
      list.replaceChildren(prior.content.cloneNode(true));
      list.dataset.source = sample ? 'sample' : 'previous-public';
    }
  }

  async function load() {
    list.setAttribute('aria-busy','true');
    try {
      const sample = ['localhost','127.0.0.1'].includes(location.hostname) &&
        new URLSearchParams(location.search).get('preview') === 'history';
      restore(sample);
      if (sample && list.dataset.source) return;
      const response = await fetch('/web-cms/public/company-history?locale='+locale,
        {credentials:'omit', signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw Error('History HTTP '+response.status);
      const snapshot = await response.json();
      render(snapshot, 'cms');
      try {
        const events = snapshot.events.map(({year,month,text,visible})=>({year,month,text,visible}));
        localStorage.setItem(key, JSON.stringify({locale,events,sourceVersionId:snapshot.sourceVersionId}));
      } catch { /* The current response is still usable without storage. */ }
    } catch (error) {
      console.warn('Company history',error);
      if (list.dataset.source) return;
      const status = element('li','',en?'Could not load company history.':'연혁을 불러오지 못했습니다.');
      status.setAttribute('role','alert');
      status.style.gridTemplateColumns='1fr';
      const retry = element('button','btn',en?'Try again':'다시 불러오기');
      retry.addEventListener('click',()=>{retry.disabled=true;void load()},{once:true});
      status.append(retry);
      list.replaceChildren(status);
    } finally {
      list.removeAttribute('aria-busy');
      list.dispatchEvent(new CustomEvent('company:content-updated',{bubbles:true}));
    }
  }
  const card = list.closest('#history');
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry=>entry.isIntersecting)) return;
    observer.disconnect();
    void load();
  },{rootMargin:'60% 0px'});
  observer.observe(card);
  const reveal = new IntersectionObserver(entries=>{
    if (entries.some(entry=>entry.isIntersecting)) {
      list.classList.add('is-visible');
      reveal.disconnect();
    }
  });
  reveal.observe(list);
}

if (typeof document !== 'undefined') {
  const list = document.querySelector('#history .company-history-list');
  if (list) mount(list);
}
