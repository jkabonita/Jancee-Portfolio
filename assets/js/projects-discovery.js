// The complete catalog stays in the HTML. Search and filters are progressive enhancements.
(() => {
  const catalog = document.querySelector('#catalog');
  if (!catalog) return;
  const input = catalog.querySelector('#project-search');
  const search = catalog.querySelector('.project-discovery');
  const clear = catalog.querySelector('.search-clear');
  const cards = [...catalog.querySelectorAll('.catalog-grid > .project-card')];
  const buttons = [...catalog.querySelectorAll('[data-filter]')];
  const status = catalog.querySelector('.filter-status');
  const empty = catalog.querySelector('.project-empty');
  const slugs = { all: '', 'Full-Stack Platforms': 'full-stack', 'Edge AI & IoT': 'ai-ml', 'Open Source': 'open-source' };
  const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const records = cards.map(card => ({ card, text: normalize(card.dataset.search || card.textContent) }));
  let category = 'all';
  let timer;

  function render() {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    let count = 0;
    const matches = new Map(buttons.map(button => [button.dataset.filter, 0]));
    for (const { card, text } of records) {
      const match = terms.every(term => text.includes(term));
      if (match) {
        matches.set('all', matches.get('all') + 1);
        matches.set(card.dataset.category, (matches.get(card.dataset.category) || 0) + 1);
      }
      card.hidden = !match || (category !== 'all' && category !== card.dataset.category);
      if (!card.hidden) { count++; card.classList.add('is-visible'); }
    }
    for (const button of buttons) {
      const selected = button.dataset.filter === category;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
      button.querySelector('span').textContent = String(matches.get(button.dataset.filter) || 0).padStart(2, '0');
    }
    const label = category === 'all' ? '' : ' in ' + buttons.find(button => button.dataset.filter === category).childNodes[0].textContent.trim();
    status.textContent = count + ' of ' + cards.length + ' projects' + label + (input.value.trim() ? ' matching your search' : '');
    empty.hidden = count !== 0;
    clear.hidden = input.value.length === 0;
  }

  function save(method = 'replaceState') {
    const url = new URL(location.href);
    if (slugs[category]) url.searchParams.set('category', slugs[category]);
    else url.searchParams.delete('category');
    if (input.value.trim()) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    if (url.href !== location.href) history[method](null, '', url);
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    category = Object.keys(slugs).find(key => slugs[key] === params.get('category')) || 'all';
    input.value = (params.get('q') || '').slice(0, 120);
    render();
  }

  for (const button of buttons) button.addEventListener('click', () => {
    category = button.dataset.filter; render(); save('pushState');
  });
  input.addEventListener('input', () => {
    clearTimeout(timer); timer = setTimeout(() => { render(); save(); }, 140);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); clear.click(); }
    if (event.key === 'Enter') { event.preventDefault(); clearTimeout(timer); render(); save(); }
  });
  clear.addEventListener('click', () => { clearTimeout(timer); input.value = ''; render(); save(); input.focus(); });
  catalog.querySelector('[data-reset-projects]').addEventListener('click', () => {
    clearTimeout(timer); category = 'all'; input.value = ''; render(); save('pushState'); input.focus();
  });
  addEventListener('popstate', restore);
  search.hidden = false;
  restore();
})();
