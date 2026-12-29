(() => {
  const menu = document.querySelector('.creator-contents');
  if (!menu) return;
  const layout = menu.closest('.creator-layout');
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const sections = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const topics = document.getElementById('creator-topics');
  const wide = matchMedia('(min-width: 768px)');
  function render(hash) {
    const match = sections.find(section => '#' + section.id === hash);
    const selected = match || sections[0];
    for (const section of sections) {
      section.setAttribute('data-creator-panel', '');
      section.toggleAttribute('data-creator-selected', section === selected);
    }
    for (const link of links) {
      if (wide.matches && link.hash === '#' + selected.id) {
        link.setAttribute('aria-current', 'location');
        // Scroll only the index when following a related link or a bookmark.
        const bottom = link.offsetTop + link.offsetHeight;
        if (link.offsetTop < menu.scrollTop) menu.scrollTop = link.offsetTop;
        else if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight;
      } else link.removeAttribute('aria-current');
    }
    if (hash === '#creator-topics' && topics) {
      if (!wide.matches) topics.querySelector('details').open = true;
      return topics;
    }
    return match;
  }
  // Reveal the destination before native fragment navigation. Retain history,
  // modified clicks, copy-link and the full document without JavaScript.
  layout.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (link) render(link.hash);
  });
  function restore(event) {
    const target = render(location.hash);
    if (!target) return;
    if (event?.type === 'hashchange') target.focus({preventScroll: true});
    target.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  window.addEventListener('hashchange', restore);
  window.addEventListener('load', restore, {once: true});
  document.addEventListener('site:localized', restore);
  // The company layout switches between one card and one per section.
  // Wait for that change before measuring the bookmarked position.
  if (layout.closest('[data-company-layout]')) {
    new MutationObserver(() => restore()).observe(layout.parentElement, {
      attributes: true, attributeFilter: ['data-company-card'],
    });
  } else wide.addEventListener('change', restore);
  render(location.hash);
})();
