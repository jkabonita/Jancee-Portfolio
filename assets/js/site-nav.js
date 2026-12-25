(() => {
  'use strict';
  document.querySelectorAll('.current-year').forEach(node => {
    node.textContent = new Date().getFullYear();
  });
  const button = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-nav');
  if (!button || !menu) return;

  function setMenu(open) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  button.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.hidden) return;
    setMenu(false);
    button.focus();
  });
  const dismissOutside = event => {
    if (!menu.hidden && !event.target.closest('.site-header')) setMenu(false);
  };
  document.addEventListener('click', dismissOutside);
  document.addEventListener('focusin', dismissOutside);
  matchMedia('(min-width: 901px)').addEventListener('change', event => {
    if (event.matches) setMenu(false);
  });
})();

(() => {
  'use strict';
  const root = document.documentElement;
  const toggle = document.querySelector('.motion-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'portfolio-motion';
  const enabled = () => root.dataset.motion !== 'off' && !reduced.matches;

  function setMotion(value) {
    root.dataset.motion = value === 'off' ? 'off' : 'on';
    const label = enabled() ? 'Pause animations' : 'Play animations';
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    if (!enabled()) {
      root.setAttribute('data-skip-intro', '');
      document.querySelectorAll('.entering').forEach(el => el.classList.remove('entering'));
    }
  }
  setMotion(root.dataset.motion);
  toggle.addEventListener('click', () => {
    setMotion(enabled() ? 'off' : 'on');
    try { localStorage.setItem(key, root.dataset.motion); } catch { /* Session only. */ }
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) setMotion(event.newValue);
  });
  window.addEventListener('pageshow', () => {
    try { setMotion(localStorage.getItem(key)); } catch { /* Keep the in-page choice. */ }
  });
  reduced.addEventListener('change', () => setMotion(root.dataset.motion));

  // Start at intersection so links, deep links and no-script content are always present.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      let stagger = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!enabled() || target.matches(':focus-within, :target') || target.querySelector(':target')) continue;
        target.style.setProperty('--wait', Math.min(stagger++ * 70, 210) + 'ms');
        target.classList.add('entering');
      }
    }, { rootMargin: '0px 0px -12px' });
    document.querySelectorAll('.area-head, .work-card, .position, .career-contact > .container, .capability-card, .profile-page .dialog-section, .case-body .dialog-section').forEach(el => observer.observe(el));
    document.addEventListener('animationend', event => {
      if (event.animationName === 'section-arrive') event.target.classList.remove('entering');
    });
  }

  // Keep the preview loops limited to visible cards, including when filters change.
  const previews = document.querySelectorAll('.work-image');
  if (previews.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting);
    });
    previews.forEach(el => observer.observe(el));
  } else previews.forEach(el => el.classList.add('in-view'));

  // Tilt the image inside the fixed link so the pointer never chases a moving hit area.
  for (const preview of previews) {
    const card = preview.closest('.work-card') || preview;
    card.addEventListener('pointermove', event => {
      if (!enabled() || event.pointerType !== 'mouse') return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      preview.style.setProperty('--tilt-x', (-y * 14) + 'deg');
      preview.style.setProperty('--tilt-y', (x * 18) + 'deg');
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      preview.style.removeProperty('--tilt-x');
      preview.style.removeProperty('--tilt-y');
    });
  }
})();
