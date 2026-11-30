(() => {
  'use strict';
  const selector = document.querySelector('[data-portrait-selector]');
  if (!selector) return;
  const viewport = selector.querySelector('.portrait-viewport');
  const slides = [...selector.querySelectorAll('[data-portrait-slide]')];
  const options = [...selector.querySelectorAll('[data-portrait-option]')];
  const counter = selector.querySelector('[data-portrait-counter]');
  const name = selector.querySelector('[data-portrait-name]');
  const detail = selector.querySelector('[data-portrait-detail]');
  const status = selector.querySelector('[data-portrait-status]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'portfolio-character-look';
  const duration = 720;
  const layers = slides.map(slide => ({
    slide,
    image: slide.querySelector('img'),
    canvas: slide.querySelector('canvas'),
    context: slide.querySelector('canvas').getContext('2d', { alpha: true })
  }));
  let selected = 0;
  let animationFrame = 0;
  let gesture = null;
  let dragFrame = 0;
  let dragOffset = 0;
  let ignoreClicksUntil = 0;

  const motionAllowed = () => !reducedMotion.matches && document.documentElement.dataset.motion !== 'off';

  function finishPixelation() {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    selector.classList.remove('is-switching');
    layers.forEach(layer => layer.slide.classList.remove('is-pixelating'));
    status.textContent = 'SELECTED';
  }

  function animatePixelation() {
    finishPixelation();
    if (!motionAllowed()) return;
    const ready = layers.filter(layer => layer.context && layer.image.complete && layer.image.naturalWidth);
    if (!ready.length) return;
    const dimensions = ready.map(layer => ({
      ...layer,
      width: layer.slide.clientWidth,
      height: layer.slide.clientHeight
    }));
    // Resize transparent canvases into coarse cells, then let CSS enlarge the pixels.
    function draw(blockSize) {
      dimensions.forEach(({ image, canvas, context, width, height }) => {
        canvas.width = Math.max(1, Math.ceil(width / blockSize));
        canvas.height = Math.max(1, Math.ceil(height / blockSize));
        context.imageSmoothingEnabled = false;
        const fit = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
        const w = image.naturalWidth * fit, h = image.naturalHeight * fit;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, (canvas.width - w) / 2, canvas.height - h, w, h);
      });
    }
    draw(1);
    ready.forEach(layer => layer.slide.classList.add('is-pixelating'));
    selector.classList.add('is-switching');
    status.textContent = 'SWITCHING';
    const start = performance.now();
    const steps = [1, 3, 6, 10, 16, 24];
    let lastStep = 0;
    function frame(now) {
      if (!motionAllowed()) { finishPixelation(); return; }
      const progress = Math.min(1, (now - start) / duration);
      if (progress >= 1) { finishPixelation(); return; }
      const step = Math.round(Math.sin(progress * Math.PI) * (steps.length - 1));
      if (step !== lastStep) { draw(steps[step]); lastStep = step; }
      animationFrame = requestAnimationFrame(frame);
    }
    animationFrame = requestAnimationFrame(frame);
  }

  function selectPortrait(index, remember = true, animate = true) {
    const next = (index + slides.length) % slides.length;
    const changed = next !== selected;
    selected = next;
    selector.style.setProperty('--portrait-nudge', '0px');
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-selected', i === selected);
      slide.setAttribute('aria-pressed', String(i === selected));
    });
    options.forEach((option, i) => option.setAttribute('aria-pressed', String(i === selected)));
    counter.textContent = `${String(selected + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    name.textContent = slides[selected].dataset.name;
    detail.textContent = slides[selected].dataset.detail;
    if (changed && animate) animatePixelation();
    if (remember) {
      try { localStorage.setItem(storageKey, slides[selected].dataset.look); } catch (_) {}
    }
  }

  slides.forEach((slide, index) => slide.addEventListener('click', event => {
    if (performance.now() < ignoreClicksUntil) { event.preventDefault(); return; }
    selectPortrait(index);
  }));
  options.forEach((option, index) => option.addEventListener('click', () => selectPortrait(index)));
  selector.querySelector('.portrait-prev').addEventListener('click', () => selectPortrait(selected - 1));
  selector.querySelector('.portrait-next').addEventListener('click', () => selectPortrait(selected + 1));
  selector.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: slides.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectPortrait(target);
  });

  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
  });
  viewport.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.horizontal) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { gesture = null; return; }
      if (Math.abs(dx) < 10 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
      gesture.horizontal = true;
      viewport.setPointerCapture(event.pointerId);
      selector.classList.add('is-dragging');
    }
    dragOffset = Math.max(-100, Math.min(100, dx)) * .18;
    if (!dragFrame) dragFrame = requestAnimationFrame(() => {
      dragFrame = 0;
      selector.style.setProperty('--portrait-nudge', `${dragOffset}px`);
    });
  });
  function endGesture(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const horizontal = gesture.horizontal;
    const commit = event.type === 'pointerup' && horizontal && Math.abs(dx) >= 42;
    gesture = null;
    if (dragFrame) cancelAnimationFrame(dragFrame);
    dragFrame = 0;
    selector.classList.remove('is-dragging');
    selector.style.setProperty('--portrait-nudge', '0px');
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    if (horizontal) ignoreClicksUntil = performance.now() + 350;
    if (commit) selectPortrait(selected + (dx < 0 ? 1 : -1));
  }
  window.addEventListener('pointerup', endGesture);
  window.addEventListener('pointercancel', endGesture);
  viewport.addEventListener('lostpointercapture', event => {
    if (event.target === viewport && gesture?.id === event.pointerId) endGesture(event);
  });

  // The site's motion toggle and OS preference both stop in-flight pixel effects.
  reducedMotion.addEventListener('change', () => { if (!motionAllowed()) finishPixelation(); });
  new MutationObserver(() => { if (!motionAllowed()) finishPixelation(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) finishPixelation(); });

  let initial = 0;
  try { const saved = localStorage.getItem(storageKey); initial = Math.max(0, slides.findIndex(slide => slide.dataset.look === saved)); } catch (_) {}
  selectPortrait(initial, false, false);
  requestAnimationFrame(() => selector.classList.add('is-ready'));
})();
