// Byte shares the site's motion preference and the existing assistant dialog.
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const chat = document.querySelector('.assistant-dialog');
  const menu = document.querySelector('.menu-toggle');
  const image = new Image();
  image.fetchPriority = 'low';
  image.src = (reduced.matches || root.dataset.motion === 'off') ? '/assets/art/byte-still.webp' : '/assets/art/byte-moves.webp';
  const footer = document.querySelector('.portfolio-footer');
  const pet = document.createElement('aside');
  pet.className = 'companion';
  pet.setAttribute('aria-label', 'Byte, portfolio guide');
  pet.innerHTML = `
    <button type="button" class="byte-bot" aria-label="Meet Byte, explore projects and robot tricks" aria-controls="byte-tools" aria-expanded="false">
      <span class="byte-shadow"></span><span class="byte-figure"><span class="byte-frames"></span></span>
      <span class="byte-hello" aria-hidden="true">Hi, I’m Byte!</span>
    </button>
    <section id="byte-tools" aria-label="Byte’s controls" hidden>
      <div class="bot-heading"><strong>Byte<span>.</span></strong><span>Portfolio guide</span><button type="button" data-close aria-label="Close Byte controls">×</button></div>
      <button type="button" class="bot-chat" aria-haspopup="dialog">Ask Byte <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16v11H10l-5 4v-4H4zM8 10h1m3 0h1m3 0h.2"/></svg></button>
      <div class="bot-section"><h2>Find projects by skill</h2><a href="/experience#stack">All skills ↗</a></div>
      <div class="bot-skills">
        <a href="/projects?q=Laravel#catalog"><img src="/assets/tech-stack/laravel.svg" alt="" width="17" height="17">Laravel</a>
        <a href="/projects?q=Python#catalog"><img src="/assets/tech-stack/python.svg" alt="" width="17" height="17">Python</a>
        <a href="/projects?q=Vue#catalog"><img src="/assets/tech-stack/vuejs.svg" alt="" width="17" height="17">Vue</a>
        <a href="/projects?q=OpenCV#catalog"><img src="/assets/tech-stack/opencv.svg" alt="" width="17" height="17">OpenCV</a>
      </div>
      <div class="bot-tricks"><h2>Robot tricks</h2><div>
        <button type="button" data-trick="wave">Wave</button><button type="button" data-trick="dance">Dance</button><button type="button" data-trick="spin">Spin</button>
      </div></div>
      <div class="bot-bottom"><button type="button" data-park>Park Byte</button><button type="button" data-hide>Hide Byte</button></div>
      <span class="visually-hidden" role="status"></span>
    </section>`;
  const bot = pet.querySelector('.byte-bot');
  const panel = pet.querySelector('#byte-tools');
  const park = pet.querySelector('[data-park]');
  const tricks = pet.querySelector('.bot-tricks');
  const chatLink = pet.querySelector('.bot-chat');
  chatLink.hidden = !chat;
  const restore = document.createElement('button');
  restore.type = 'button';
  restore.className = 'byte-restore';
  restore.textContent = 'Show Byte';
  restore.hidden = true;
  document.querySelector('.portfolio-footer .container>div')?.prepend(restore);
  const key = 'portfolio-byte-mode';
  let mode = 'park';
  try {
    mode = sessionStorage.getItem(key) || mode;
  } catch { /* The controls also work without storage. */ }

  let x = 0, size = 0, right = 0, direction = -1, segment = 0;
  let start = 0, end = 0;
  let frame = 0, timer = 0, scrollTimer = 0, hovering = false, scrolling = false;
  let drag = null, dragged = false;
  const margin = 6;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const motion = () => !reduced.matches && root.dataset.motion !== 'off';
  const blocked = () => document.hidden || menu?.getAttribute('aria-expanded') === 'true' ||
    !!document.querySelector('dialog[open], input:focus, textarea:focus, [contenteditable=true]:focus');
  const canWalk = () => motion() && mode === 'roam' && !pet.hidden && !drag && !hovering && !scrolling && panel.hidden && !bot.matches(':focus-visible');

  function place(px) {
    x = clamp(px, margin, right);
    bot.style.transform = 'translate3d(' + x + 'px,0,0)';
    bot.classList.toggle('near-left', x < 65);
    bot.classList.toggle('near-right', x > right - 65);
  }
  // Measure once after scrolling or a layout change. Walk on a clear strip of the
  // screen, preferring a project cover to the text or controls immediately below it.
  function choosePath() {
    const floor = pet.getBoundingClientRect().bottom + (parseFloat(pet.style.getPropertyValue('--lift')) || 0);
    const maxLift = Math.min(230, Math.max(0, floor * .44 - size));
    const obstacles = [];
    const selectors = 'h1,h2,h3,h4,p,li,button,a:not(.case-cover),summary,figcaption,input,dt,dd,.tools,.work-tags,.filter-status,.project-gallery-frame';
    for (const element of document.querySelectorAll('main :is(' + selectors + '), .portfolio-footer :is(a,p,button)')) {
      const r = element.getBoundingClientRect();
      if (r.width && r.bottom > floor - size - maxLift && r.top < floor) obstacles.push(r);
    }
    obstacles.sort((a,b) => a.left - b.left);
    let best = -Infinity, lift = 0;
    for (let h = 0; h <= maxLift; h += 12) {
      const base = floor - h;
      let left = margin;
      function consider(rightEdge) {
        const available = rightEdge - left;
        const score = available - h * .55 + (x >= left && x <= rightEdge ? 40 : 0);
        if (available >= 0 && score > best) {
          best = score; start = left; end = rightEdge; lift = h;
        }
      }
      for (const r of obstacles) {
        if (r.top > base - size * .06 || r.bottom < base - size * .93) continue;
        consider(r.left - size * .93);
        left = Math.max(left, r.right - size * .07);
      }
      consider(right);
      if (end - start >= right - margin && best > 0) break;
    }
    // In a full page of copy, tuck into the outer margin until a path opens.
    if (best === -Infinity) start = end = right;
    pet.style.setProperty('--lift', lift + 'px');
    place(!x ? end : clamp(x, start, end));
  }
  function alignPanel() {
    const left = clamp(x + size / 2 - panel.offsetWidth / 2, 10, root.clientWidth - panel.offsetWidth - 10);
    panel.style.left = left + 'px';
    panel.style.setProperty('--notch', (x + size / 2 - left) + 'px');
  }
  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = 0;
    bot.dataset.pose = 'idle';
    bot.classList.remove('facing-left');
    tricks.querySelector('[data-active]')?.removeAttribute('data-active');
  }
  function perform(pose, duration, then) {
    stop();
    if (!motion()) return;
    bot.dataset.pose = pose;
    // Start a trick at its first rendered pose even when a previous loop was mid-step.
    const poses = bot.querySelector('.byte-frames').getAnimations?.()[0];
    if (poses) poses.currentTime = 0;
    timer = setTimeout(() => { stop(); then?.(); }, duration);
  }
  function walk() {
    stop();
    if (!canWalk() || end - start < 35) return;
    if (x <= start + 1) direction = 1;
    if (x >= end - 1) direction = -1;
    const distance = Math.min(480, (end - start) * .48);
    let target = clamp(x + direction * distance, start, end);
    if (direction < 0 && target < start + 55) target = start;
    if (direction > 0 && target > end - 55) target = end;
    bot.classList.toggle('facing-left', direction < 0);
    bot.dataset.pose = 'walk';
    let last = 0;
    function step(now) {
      const dt = last ? Math.min(70, now - last) : 0;
      last = now;
      place(x + direction * Math.min(Math.abs(target - x), size * .00091 * dt));
      if (Math.abs(target - x) > .1) frame = requestAnimationFrame(step);
      else perform(['wave', 'idle', 'spin', 'idle'][segment++ % 4], 1650, walk);
    }
    frame = requestAnimationFrame(step);
  }
  function setOpen(open) {
    stop();
    panel.hidden = !open;
    bot.setAttribute('aria-expanded', String(open));
    if (open) {
      panel.scrollTop = 0;
      alignPanel();
      perform('wave', 1440);
    } else if (canWalk()) timer = setTimeout(walk, 600);
  }
  function sync() {
    stop();
    const hidden = mode === 'hidden';
    restore.hidden = !hidden;
    pet.hidden = hidden || blocked();
    if (pet.hidden) {
      setOpen(false);
      hovering = false;
      return;
    }
    pet.classList.toggle('parked', mode === 'park' || !motion());
    size = bot.offsetWidth;
    right = Math.max(margin, root.clientWidth - size - margin);
    if (mode === 'park' || !motion()) {
      pet.style.setProperty('--lift', '0px');
      place(right);
    } else if (panel.hidden && !drag && !hovering) choosePath();
    else place(x);
    tricks.hidden = park.hidden = !motion();
    park.textContent = mode === 'park' ? 'Let Byte walk' : 'Park Byte';
    if (!panel.hidden) {
      pet.style.setProperty('--lift', Math.min(Number.parseFloat(pet.style.getPropertyValue('--lift')) || 0, innerHeight * .2) + 'px');
      alignPanel();
    }
    if (!canWalk()) return;
    timer = setTimeout(walk, 360);
  }
  function preference(value) {
    mode = value;
    try { sessionStorage.setItem(key, mode); } catch { /* Page only. */ }
    sync();
  }
  bot.addEventListener('click', event => {
    if (dragged && event.detail) { dragged = false; return; }
    setOpen(panel.hidden);
  });
  bot.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    if (panel.hidden && !drag) perform('wave', 1440);
  });
  bot.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = false;
    if (canWalk()) { stop(); timer = setTimeout(walk, 400); }
  });
  bot.addEventListener('focus', () => { if (panel.hidden) stop(); });
  bot.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    if (!panel.hidden || !motion() || mode === 'park') return;
    stop();
    drag = { start: event.clientX, x };
    bot.setPointerCapture(event.pointerId);
  });
  bot.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    const dx = event.clientX - drag.start;
    if (Math.abs(dx) < 5 && !dragged) return;
    dragged = true;
    bot.dataset.pose = 'walk';
    bot.classList.toggle('facing-left', dx < 0);
    place(drag.x + dx);
  });
  bot.addEventListener('lostpointercapture', () => {
    if (!drag) return;
    drag = null;
    if (dragged) {
      start = margin; end = right;
      stop();
      if (canWalk()) timer = setTimeout(walk, 1200);
    }
  });
  panel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const trick = button.dataset.trick;
    if (trick) {
      perform(trick, {wave:1440, dance:2800, spin:1200}[trick]);
      button.setAttribute('data-active', '');
      panel.querySelector('[role=status]').textContent = 'Byte is ' + ({wave:'waving', dance:'dancing', spin:'spinning'})[trick] + '.';
      return;
    }
    bot.focus({preventScroll:true});
    setOpen(false);
    if (button === chatLink) chat.showModal();
    if (button === park) preference(mode === 'park' ? 'roam' : 'park');
    if (button.hasAttribute('data-hide')) preference('hidden');
  });
  restore.addEventListener('click', () => { preference('park'); bot.focus({preventScroll:true}); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      bot.focus({preventScroll:true});
      setOpen(false);
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !pet.contains(event.target)) setOpen(false);
  }, {passive:true});
  pet.addEventListener('focusout', event => {
    if (!pet.contains(event.relatedTarget)) setOpen(false);
  });
  // Stay out of the way during scrolling, form input, galleries and mobile navigation.
  function onScroll() {
    if (mode === 'park' || !motion() || drag || !panel.hidden || bot.matches(':focus-visible')) return;
    if (!scrolling) { scrolling = true; sync(); }
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { scrolling = false; sync(); }, 180);
  }
  function inputChange(event) {
    if (event.target.matches('input, textarea, [contenteditable=true]')) queueMicrotask(sync);
  }
  image.decode().then(() => {
    footer.append(pet);
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', sync);
    window.addEventListener('pagehide', stop);
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      try { mode = sessionStorage.getItem(key) || 'park'; } catch { /* Keep the current choice. */ }
      sync();
    });
    if ('ResizeObserver' in window) {
      let initial = true;
      new ResizeObserver(() => {
        if (!initial && panel.hidden && !drag && !scrolling) sync();
        initial = false;
      }).observe(document.querySelector('main'));
    }
    document.addEventListener('focusin', inputChange);
    document.addEventListener('focusout', inputChange);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('toggle', event => { if (event.target.matches('dialog')) sync(); }, true);
    reduced.addEventListener('change', sync);
    const observer = new MutationObserver(sync);
    observer.observe(root, {attributeFilter:['data-motion']});
    if (menu) observer.observe(menu, {attributeFilter:['aria-expanded']});
    sync();
  }).catch(() => { /* Ask Byte remains accessible without the artwork. */ });
})();
