(() => {
  const layout = document.querySelector('.creator-layout');
  if (!layout) return;
  const tools = layout.querySelector('.creator-tools');
  const menu = layout.querySelector('.creator-contents');
  const topics = tools.querySelector('.creator-index');
  const search = tools.querySelector('.creator-search');
  const input = search.querySelector('input');
  const results = search.querySelector('#creator-results');
  const list = results.querySelector('ul');
  const empty = results.querySelector('p');
  const links = [...menu.querySelectorAll('a')];
  const mobileLinks = [...topics.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const header = document.querySelector('.site-header');
  let current = -1;
  let width = tools.offsetWidth;
  let bookmark;

  function select(index) {
    if (index === current) return;
    current = index;
    for (const group of [links, mobileLinks]) {
      for (const [i, link] of group.entries()) {
        if (i === index) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
    // Keep the selected row visible without moving the document or keyboard focus.
    const row = links[index].getBoundingClientRect();
    const panel = menu.getBoundingClientRect();
    if (row.top < panel.top) menu.scrollTop += row.top - panel.top;
    else if (row.bottom > panel.bottom) menu.scrollTop += row.bottom - panel.bottom;
  }

  function followReading() {
    // A reflow can dispatch a scroll before the toolbar's ResizeObserver runs.
    if (tools.offsetWidth !== width) return;
    const edge = Math.max(header?.getBoundingClientRect().bottom || 0, tools.getBoundingClientRect().bottom);
    const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    if (bookmark) {
      const top = bookmark.getBoundingClientRect().top;
      // The last few topics may run out of space before reaching the toolbar.
      if (top >= edge - 1 && (top <= edge + 32 || (atEnd && top < innerHeight))) return;
      bookmark = null;
    }
    if (atEnd) return select(sections.length - 1);
    const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= edge + 32);
    select(Math.max(0, index));
  }

  function restore(event) {
    const target = document.getElementById(location.hash.slice(1));
    bookmark = null;
    if (!target || !layout.contains(target)) return;
    const moveFocus = event?.type === 'hashchange' || event?.type === 'click';
    if (target.id === 'creator-topics') {
      topics.open = !!topics.offsetWidth;
      const entry = topics.open ? topics.querySelector('summary') : links[Math.max(0, current)];
      if (moveFocus) entry.focus({preventScroll: true});
      entry.scrollIntoView({block: 'nearest', behavior: 'instant'});
      return;
    }
    const section = target.closest('.creator-section');
    if (!sections.includes(section)) return;
    const answer = target.closest('details');
    if (answer) answer.open = true;
    bookmark = target;
    select(sections.indexOf(section));
    if (moveFocus) (answer?.querySelector('summary') || section).focus({preventScroll: true});
    target.scrollIntoView({block: 'start', behavior: 'instant'});
  }

  // Match the displayed translation, including the text of collapsed answers.
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  function showMatches() {
    const query = normalize(input.value);
    list.replaceChildren();
    results.hidden = !query;
    empty.hidden = true;
    if (!query) return;
    topics.open = false;
    const terms = query.split(' ');
    const matches = text => {
      const normalized = normalize(text);
      return terms.every(term => normalized.includes(term));
    };
    const hits = [];
    for (const [i, section] of sections.entries()) {
      const label = links[i].textContent;
      const heading = section.querySelector('h2').textContent;
      const direct = matches(label + ' ' + heading);
      const answers = [...section.querySelectorAll('details')].filter(d => matches(d.textContent));
      if (direct || !answers.length && matches(section.textContent)) {
        hits.push({id: section.id, label, rank: direct ? 0 : 2});
      } else {
        for (const answer of answers) {
          hits.push({id: answer.id, label: answer.querySelector('summary').textContent, rank: 1});
        }
      }
    }
    for (const hit of hits.sort((a, b) => a.rank - b.rank)) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + hit.id;
      link.textContent = hit.label;
      item.append(link);
      list.append(item);
    }
    empty.hidden = hits.length > 0;
    results.scrollTop = 0;
  }

  search.hidden = false;
  input.addEventListener('input', showMatches);
  input.addEventListener('focus', showMatches);
  input.addEventListener('click', showMatches);
  search.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      input.focus();
      results.hidden = true;
      return;
    }
    if (event.key === 'Enter' && event.target === input && !results.hidden) {
      list.querySelector('a')?.click();
    }
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
    if (results.hidden) showMatches();
    const options = [input, ...list.querySelectorAll('a')];
    if (options.length === 1) return;
    event.preventDefault();
    const next = options.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1);
    options[(next + options.length) % options.length].focus();
  });
  topics.addEventListener('toggle', () => {
    if (topics.open) results.hidden = true;
  });
  tools.addEventListener('keydown', event => {
    if (event.key === 'Escape' && topics.open) {
      topics.open = false;
      topics.querySelector('summary').focus();
    }
  });
  function dismiss(event) {
    if (!search.contains(event.target)) results.hidden = true;
    if (!topics.contains(event.target)) topics.open = false;
  }
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  layout.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    topics.open = false;
    results.hidden = true;
    if (link.hash === location.hash) {
      event.preventDefault();
      restore(event);
    }
  });

  function measure() {
    layout.style.setProperty('--guide-tools-height', tools.offsetHeight + 'px');
    if (width !== tools.offsetWidth) {
      width = tools.offsetWidth;
      // Preserve an explicit jump only while the reader is still at that target.
      current = -1;
      if (bookmark) {
        select(sections.indexOf(bookmark.closest('.creator-section')));
        bookmark.scrollIntoView({block: 'start', behavior: 'instant'});
      }
    }
    followReading();
  }
  measure();
  new ResizeObserver(measure).observe(tools);
  window.addEventListener('scroll', followReading, {passive: true});
  window.addEventListener('hashchange', restore);
  window.addEventListener('load', restore, {once: true});
  document.addEventListener('site:localized', () => {
    if (!results.hidden) showMatches();
    measure();
    restore();
  });
  restore();
})();
