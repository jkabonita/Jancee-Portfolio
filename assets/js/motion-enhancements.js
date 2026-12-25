(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const surfaceSelector = '.project-card, .skill-group, .capability-card, .certificate-card, .leadership-group, .experience-proof';
  const surfaces = [...document.querySelectorAll(surfaceSelector)];

  // Decorative project animations do no work while their illustrations are off screen.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting);
    }, { rootMargin: '120px 0px' });
    document.querySelectorAll('.project-visual, .stack-ribbon').forEach(visual => {
      visual.setAttribute('data-offscreen', '');
      observer.observe(visual);
    });
  }

  // Delay siblings in small increments to give visible sections a purposeful rhythm.
  document.querySelectorAll('.reveal').forEach((item) => {
    const siblings = [...(item.parentElement?.children || [])].filter((node) => node.classList.contains('reveal'));
    if (siblings.length > 1) {
      item.style.setProperty('--motion-stagger-delay', `${Math.min(siblings.indexOf(item) * 65, 260)}ms`);
    }
  });

  surfaces.forEach((surface) => {
    surface.classList.add('motion-surface');
    const glow = document.createElement('span');
    glow.className = 'motion-glow';
    glow.setAttribute('aria-hidden', 'true');
    surface.prepend(glow);
  });

  let activeSurface = null;
  let queuedPoint = null;
  let frame = 0;

  const motionEnabled = () => !reducedMotion.matches && finePointer.matches && root.dataset.motion !== 'off';
  const clearSurface = () => {
    if (!activeSurface) return;
    activeSurface.classList.remove('is-pointer-active');
    activeSurface.style.removeProperty('--motion-x');
    activeSurface.style.removeProperty('--motion-y');
    activeSurface = null;
    queuedPoint = null;
  };

  const applyPointerPosition = () => {
    frame = 0;
    if (!motionEnabled() || !activeSurface || !queuedPoint) return;
    const rect = activeSurface.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, ((queuedPoint.x - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((queuedPoint.y - rect.top) / rect.height) * 100));
    activeSurface.style.setProperty('--motion-x', `${x}%`);
    activeSurface.style.setProperty('--motion-y', `${y}%`);
    queuedPoint = null;
  };

  document.addEventListener('pointermove', (event) => {
    if (!motionEnabled() || event.pointerType !== 'mouse') return;
    const surface = event.target.closest?.(surfaceSelector);
    if (!surface) {
      clearSurface();
      return;
    }
    if (activeSurface !== surface) {
      clearSurface();
      activeSurface = surface;
      activeSurface.classList.add('is-pointer-active');
    }
    queuedPoint = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(applyPointerPosition);
  }, { passive: true });

  document.addEventListener('pointerout', (event) => {
    if (!activeSurface) return;
    const nextSurface = event.relatedTarget?.closest?.(surfaceSelector) || null;
    if (nextSurface !== activeSurface) clearSurface();
  }, { passive: true });

  const syncMotion = () => {
    if (!motionEnabled()) clearSurface();
  };
  reducedMotion.addEventListener?.('change', syncMotion);
  finePointer.addEventListener?.('change', syncMotion);
  new MutationObserver(syncMotion).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
})();
