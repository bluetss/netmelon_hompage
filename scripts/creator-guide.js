(() => {
  const menu = document.querySelector('.creator-contents');
  if (!menu) return;
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const sections = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const wide = matchMedia('(min-width: 768px)');
  let selected = sections.find(s => '#'+s.id === location.hash)?.id || sections[0]?.id;
  function render() {
    for (const section of sections) {
      section.hidden = false;
      section.setAttribute('data-creator-panel', '');
      section.toggleAttribute('data-creator-selected', section.id === selected);
    }
    for (const link of links) {
      if (wide.matches && link.hash === '#'+selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  menu.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !wide.matches) return;
    event.preventDefault(); selected = link.hash.slice(1); render();
    history.replaceState(null, '', link.hash);
  });
  window.addEventListener('hashchange', () => {
    const id=location.hash.slice(1);
    if(sections.some(s=>s.id===id)) { selected=id; render(); }
  });
  wide.addEventListener('change', render);
  render();
})();
