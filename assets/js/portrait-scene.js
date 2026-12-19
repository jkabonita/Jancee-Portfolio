// A projected, undulating point grid behind the portrait. Keep the photo stationary.
(() => {
  'use strict';
  const art = document.querySelector('.portrait-art');
  if (!art) return;
  const button = art.querySelector('.portrait-switch');
  const pixel = art.querySelector('.pixel-portrait');
  pixel.decode().then(() => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const active = art.classList.toggle('pixel-view');
      button.setAttribute('aria-pressed', String(active));
      pixel.setAttribute('aria-hidden', String(!active));
      pixel.previousElementSibling.setAttribute('aria-hidden', String(active));
    });
  }).catch(() => { /* The photograph remains available. */ });

  const canvas = art.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0 };
  let x = 0, y = 0, time = 0, frame = 0, last = 0, visible = true;
  const { cos, sin } = Math;
  // Sample the wave along the x axis once per frame. Each row represents a
  // different depth, with larger, brighter pixels near the crest.
  const columns = Array.from({ length: 98 }, (_, i) => ({ u: i * 5 - 242 }));
  function draw() {
    ctx.clearRect(-220, -220, 440, 440);
    for (const column of columns) {
      column.phase = column.u * .014 + time * .52 + x * .58;
      column.wave = sin(column.phase) * 35 - column.u * .27 + y * 20;
    }
    for (let row = -28; row <= 28; row++) {
      const depth = row / 28;
      const glow = 1 - Math.abs(depth);
      const size = .85 + glow * glow * 1.45;
      ctx.fillStyle = 'rgba(255,255,255,' + (.11 + glow * .77) + ')';
      ctx.beginPath();
      for (const { u, phase, wave } of columns) {
        const v = wave + depth * 157 + cos(phase * 1.5 + depth * 4 - time * .76) * 28;
        if (u * u + v * v < 48400) ctx.rect(u + depth * 10, v, size, size);
      }
      ctx.fill();
    }
  }
  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - last < 1000 / 30 - 1) return;
    const dt = Math.min((now - last) / 1000, .08);
    last = now;
    time += dt;
    const ease = 1 - Math.exp(-dt * 6);
    x += (pointer.x - x) * ease;
    y += (pointer.y - y) * ease;
    draw();
  }
  function sync() {
    const paused = reduced.matches || root.dataset.motion === 'off' || !visible || document.hidden || !!document.querySelector('dialog[open]');
    art.classList.toggle('paused', paused);
    if (paused) {
      cancelAnimationFrame(frame);
      frame = last = 0;
    } else if (!frame) frame = requestAnimationFrame(animate);
  }
  art.addEventListener('pointermove', event => {
    if (!frame || event.pointerType === 'touch') return;
    const rect = art.getBoundingClientRect();
    pointer.x = 2 * (event.clientX - rect.left) / rect.width - 1;
    pointer.y = 2 * (event.clientY - rect.top) / rect.height - 1;
  }, { passive: true });
  art.addEventListener('pointerleave', () => { pointer.x = pointer.y = 0; });
  function resize() {
    const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    canvas.width = canvas.height = size;
    ctx.setTransform(size / 440, 0, 0, size / 440, size / 2, size / 2);
    draw();
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(art);
  }
  new MutationObserver(sync).observe(root, { attributeFilter: ['data-motion'] });
  document.addEventListener('toggle', sync, true);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
})();
