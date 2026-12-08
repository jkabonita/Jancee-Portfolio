(() => {
  'use strict';
  document.querySelectorAll('.current-year').forEach(node => { node.textContent = new Date().getFullYear(); });
  const button = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-nav');
  function setMenu(open) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  button?.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
  menu?.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('.motion-toggle');
  try { document.documentElement.dataset.motion = localStorage.getItem('portfolio-motion') || 'on'; } catch { /* Optional preference. */ }
  function syncMotion() {
    const paused = document.documentElement.dataset.motion === 'off';
    motion.textContent = reduced.matches ? 'Reduced motion enabled' : paused ? 'Resume animations ▷' : 'Pause animations Ⅱ';
    motion.setAttribute('aria-pressed', String(paused || reduced.matches));
    motion.disabled = reduced.matches;
  }
  motion?.addEventListener('click', () => {
    const value = document.documentElement.dataset.motion === 'off' ? 'on' : 'off';
    document.documentElement.dataset.motion = value;
    try { localStorage.setItem('portfolio-motion', value); } catch { /* Optional preference. */ }
    syncMotion();
  });
  reduced.addEventListener('change', syncMotion);
  syncMotion();
})();
