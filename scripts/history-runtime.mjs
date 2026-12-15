export function groupEvents(snapshot, locale) {
  if (snapshot.locale !== locale || !Array.isArray(snapshot.events) || !snapshot.events.length ||
      snapshot.events.length > 200) throw Error('Invalid timeline');
  const years = new Map();
  for (const event of snapshot.events) {
    if (event.visible !== true || !/^[1-9][0-9]{3}$/.test(event.year) ||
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
  async function load() {
    list.setAttribute('aria-busy','true');
    try {
      const sample = ['localhost','127.0.0.1'].includes(location.hostname) &&
        new URLSearchParams(location.search).get('preview') === 'history';
      const response = await fetch(sample ? '/data/company-history.'+locale+'.json' :
        '/web-cms/public/company-history?locale='+locale,
        {credentials:'omit', signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw Error('History HTTP '+response.status);
      const snapshot = await response.json();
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
      list.dataset.version = snapshot.sourceVersionId || '';
    } catch (error) {
      console.warn('Company history',error);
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
