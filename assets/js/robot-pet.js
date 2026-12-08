(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');
  const hiddenKey = 'portfolio-byte-hidden';
  const frames = '.portrait-viewport, .project-visual, .ai-visual, .leadership-gallery-preview, .education-card, .certificate-card';
  const pet = document.createElement('aside');
  pet.className = 'robot-pet';
  pet.setAttribute('aria-label', 'Byte, your robot cat companion');
  pet.dataset.facing = 'right';
  pet.innerHTML = `
    <span class="robot-pet__speech" aria-hidden="true">You can ask me about Jancee!</span>
    <button class="robot-pet__body" type="button" aria-label="Talk to Byte about Jancee">
      <svg viewBox="0 0 72 72" aria-hidden="true" focusable="false">
        <ellipse class="robot-pet__shadow" cx="37" cy="66" rx="27" ry="4"/>
        <g class="robot-pet__drawing">
          <path class="robot-pet__tail" d="M22 49C8 49 6 40 11 35"/>
          <g class="robot-pet__back-leg"><path class="robot-pet__joint" d="M23 51h9l-2 12h-9z"/><rect class="robot-pet__shell" x="19" y="60" width="13" height="5" rx="2"/></g>
          <g class="robot-pet__front-leg"><path class="robot-pet__joint" d="M43 51h9l2 12H43z"/><rect class="robot-pet__shell" x="42" y="60" width="14" height="5" rx="2"/></g>
          <g class="robot-pet__chassis">
            <rect class="robot-pet__shell" x="19" y="39" width="37" height="18" rx="7"/>
            <path class="robot-pet__joint" d="M27 44h11v8H27z"/>
            <path class="robot-pet__light" d="M33 44l-3 5h3l-1 5 5-7h-3l1-3z"/>
            <path class="robot-pet__shell robot-pet__head" d="M29 25l1-15 12 10h10l10-10 1 17v13c0 5-5 8-17 8S27 44 27 39V28z"/>
            <path fill="#4d94e9" d="M33 17l1 7h6zm25 0l-6 7h6z"/>
            <rect class="robot-pet__panel" x="31" y="26" width="29" height="16" rx="6"/>
            <g class="robot-pet__expression"></g>
            <circle class="robot-pet__light" cx="60" cy="44" r="2"/>
          </g>
          <g class="robot-pet__hearts" fill="#fc9fcb"><path d="M13 21c-6-5-9 4 0 8 9-4 6-13 0-8z"/><path d="M62 4c-4-4-7 3 0 6 7-3 4-10 0-6z"/></g>
          <text class="robot-pet__zzz" x="9" y="25">z Z</text>
        </g>
      </svg>
    </button>`;
  const dock = document.createElement('div');
  dock.className = 'byte-dock';
  dock.innerHTML = `
    <section class="byte-panel" id="byte-companion-panel" aria-label="Byte companion controls" hidden>
      <div class="byte-panel__heading"><strong>BYTE <span>/ portfolio assistant</span></strong><button type="button" data-byte-action="close" aria-label="Close Byte controls">&times;</button></div>
      <p class="byte-panel__hint">Explore the person behind the projects.</p>
      <div class="byte-chat__messages" role="log" aria-label="Conversation with Byte" aria-live="polite" aria-relevant="additions text">
        <p class="byte-chat__message" data-role="assistant">Hi, I’m Byte. I know Jancee’s projects, skills, experience, education, leadership, and certificates. What would you like to explore?</p>
      </div>
      <div class="byte-chat__suggestions" aria-label="Suggested questions">
        <button type="button" data-byte-question="What are Jancee’s strongest projects?">Explore projects</button>
        <button type="button" data-byte-question="What AI and IoT work has Jancee done?">AI &amp; IoT work</button>
        <button type="button" data-byte-question="What programming languages and frameworks does Jancee use?">Skills &amp; stack</button>
        <button type="button" data-byte-question="Summarize Jancee’s software development experience with dates.">Work experience</button>
        <button type="button" data-byte-question="What is Jancee’s education and academic recognition?">Education</button>
        <button type="button" data-byte-question="What leadership and community service has Jancee done?">Leadership</button>
        <button type="button" data-byte-question="What certificates and credentials does Jancee have?">Certificates</button>
        <button type="button" data-byte-question="How can I contact Jancee about a junior role?">Contact Jancee</button>
      </div>
      <form class="byte-chat__form">
        <label class="byte-chat__label" for="byte-question">Ask Byte about Jancee</label>
        <div class="byte-chat__composer"><textarea id="byte-question" name="question" rows="2" maxlength="900" placeholder="Ask about Jancee…" required></textarea><button type="submit" aria-label="Send question to Byte">Send <span aria-hidden="true">↗</span></button></div>
      </form>
      <p class="byte-chat__status" role="status" aria-live="polite"></p>
      <div class="byte-chat__request-actions"><button type="button" class="byte-chat__stop" hidden>Stop response</button><button type="button" class="byte-chat__retry" hidden>Try again ↗</button></div>
      <p class="byte-chat__note">Based on Jancee’s public portfolio; answers may make mistakes. Chat stays in this browser tab. Messages go to Groq or SambaNova.</p>
      <div class="byte-chat__links"><a href="/about">About ↗</a><a href="/projects">Projects ↗</a><a href="/experience">Experience ↗</a><a href="/Jancee-Kenn-E-Abonita-Resume.pdf">Résumé ↓</a><button type="button" class="byte-chat__clear">Clear chat</button></div>
      <details class="byte-play"><summary>Play with Byte</summary>
      <div class="byte-panel__actions">
        <button type="button" data-byte-action="pet">Pet Byte</button>
        <button type="button" data-byte-action="treat">Give a treat</button>
        <button type="button" data-byte-action="seek">Hide &amp; seek</button>
        <button type="button" data-byte-action="nap">Take a nap</button>
      </div>
      </details>
      <button class="byte-panel__away" type="button" data-byte-action="away">Hide Byte</button>
    </section>
    <button class="byte-dock__invite" type="button">You can ask me about Jancee!</button>
    <span class="byte-announcement" role="status" aria-live="polite"></span>
    <button class="byte-dock__toggle" type="button" aria-expanded="false" aria-controls="byte-companion-panel" aria-label="Open Byte companion controls">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V3l6 4h4l6-4v12a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M8 12v2m8-2v2m-6 3h4"/></svg>
      <span>Byte</span><span class="byte-dock__mood">Curious</span>
    </button>`;
  document.body.append(pet, dock);

  const body = pet.querySelector('.robot-pet__body');
  const speech = pet.querySelector('.robot-pet__speech');
  const expression = pet.querySelector('.robot-pet__expression');
  const panel = dock.querySelector('.byte-panel');
  const toggle = dock.querySelector('.byte-dock__toggle');
  const moodLabel = dock.querySelector('.byte-dock__mood');
  const announcement = dock.querySelector('.byte-announcement');
  const awayButton = dock.querySelector('[data-byte-action="away"]');
  const face = {
    curious: '<g class="robot-pet__eyes"><path d="M38 31v5m15-6v7"/><path d="M44 38q2 2 4 0"/></g>',
    happy: '<g class="robot-pet__eyes"><path d="M35 34q4-6 8 0m6 0q4-6 8 0"/><path d="M43 37q3 5 6 0"/></g>',
    shy: '<g class="robot-pet__eyes"><path d="M36 34l5 2m10 0l5-2m-12 5h4"/></g><g class="robot-pet__blush"><path d="M34 38h5m14 0h5"/></g>',
    excited: '<g class="robot-pet__eyes"><path d="M39 29v8m-4-4h8m10-4v8m-4-4h8m-13 5q2 4 4 0"/></g>',
    surprised: '<g class="robot-pet__eyes"><circle cx="39" cy="33" r="3"/><circle cx="53" cy="33" r="3"/><circle cx="46" cy="39" r="1.5"/></g>',
    sleepy: '<g class="robot-pet__eyes"><path d="M35 35h8m6 0h8m-12 4h3"/></g>'
  };
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const width = () => document.documentElement.clientWidth;
  const floor = () => ({ x: clamp(width() - 230, 12, Math.max(12, width() - 84)), y: Math.max(96, innerHeight - 98) });
  let point = floor(), visible = 72, mood = 'curious', state = 'idle';
  let movement = null, maskMovement = null, journey = null, timer = 0;
  let scrollFrame = 0, gazeFrame = 0, gazePoint = null;
  let anchor = null, lastFrame = null, held = false, panelOpen = false, dismissed = false, napping = false;
  let visits = 0, affection = 0;
  let explorationReady = false;
  try { dismissed = sessionStorage.getItem(hiddenKey) === 'true'; } catch { /* Optional preference. */ }

  const overlay = () => Boolean(document.querySelector('dialog[open], .menu-toggle[aria-expanded="true"]'));
  const motionOff = () => reduced.matches || root.dataset.motion === 'off';
  const blocked = () => !explorationReady || dismissed || document.hidden || held || panelOpen || napping || motionOff() || overlay();
  const transform = p => `translate3d(${p.x}px,${p.y}px,0)`;
  const clip = n => `inset(0px 0px ${72 - n}px 0px)`;
  function paint() {
    pet.style.transform = transform(point);
    body.style.clipPath = clip(visible);
    pet.dataset.bubble = point.x > width() / 2 ? 'left' : 'right';
  }
  function setMood(next, text, announce = false) {
    mood = next;
    pet.dataset.mood = next;
    dock.dataset.mood = next;
    expression.innerHTML = face[next];
    speech.textContent = text;
    updateLabel();
    if (announce) announcement.textContent = `Byte: ${text}`;
  }
  function updateLabel() {
    moodLabel.textContent = dismissed ? 'Away' : ['peek', 'hiding'].includes(state) ? 'Hiding' : mood[0].toUpperCase() + mood.slice(1);
    toggle.setAttribute('aria-label', 'Byte ' + moodLabel.textContent + (panelOpen ? ': Close companion controls' : ': Open companion controls'));
    body.setAttribute('aria-label', ['peek', 'hiding'].includes(state) ? 'Find Byte hiding in this frame' : napping ? 'Wake Byte the robot cat' : 'Talk to Byte about Jancee');
  }
  function setState(next) { state = next; pet.dataset.state = next; updateLabel(); }
  function stop() {
    clearTimeout(timer);
    timer = 0;
    if (movement) {
      const p = clamp(Number(movement.currentTime || 0) / journey.duration, 0, 1);
      const segment = p < .5 ? [journey.from, journey.via, p * 2] : [journey.via, journey.to, (p - .5) * 2];
      point = { x: segment[0].x + (segment[1].x - segment[0].x) * segment[2], y: segment[0].y + (segment[1].y - segment[0].y) * segment[2] };
      visible = journey.fromVisible + (journey.toVisible - journey.fromVisible) * p;
      movement.cancel();
      maskMovement.cancel();
      movement = maskMovement = journey = null;
    }
    pet.dataset.walking = 'false';
    paint();
  }
  function later(fn, delay = 2400) {
    clearTimeout(timer);
    timer = 0;
    if (!blocked()) timer = setTimeout(() => { timer = 0; if (!blocked()) fn(); }, delay);
  }
  function moveTo(target, options = {}, done = () => {}) {
    stop();
    const destination = { x: clamp(target.x, 8, Math.max(8, width() - 80)), y: clamp(target.y, 90, Math.max(90, innerHeight - 76)) };
    const cut = options.visible ?? 72;
    if (motionOff()) { point = destination; visible = cut; paint(); done(); return; }
    const duration = options.duration || clamp(Math.hypot(destination.x - point.x, destination.y - point.y) / 230 * 1000, 650, 2400);
    const via = { x: (point.x + destination.x) / 2, y: (point.y + destination.y) / 2 - (options.hop === false ? 0 : 44) };
    pet.dataset.facing = destination.x >= point.x ? 'right' : 'left';
    pet.dataset.walking = String(options.hop !== false);
    journey = { from: { ...point }, via, to: destination, fromVisible: visible, toVisible: cut, duration };
    movement = pet.animate([{ transform: transform(point) }, { transform: transform(via), offset: .5 }, { transform: transform(destination) }], { duration, easing: 'linear', fill: 'forwards' });
    maskMovement = body.animate([{ clipPath: clip(visible) }, { clipPath: clip(cut) }], { duration, easing: 'linear', fill: 'forwards' });
    movement.onfinish = () => {
      point = destination; visible = cut; paint();
      movement.cancel(); maskMovement.cancel();
      movement = maskMovement = journey = null;
      pet.dataset.walking = 'false';
      done();
    };
  }
  function candidateFrames() {
    return [...document.querySelectorAll(frames)].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width >= 110 && r.height >= 70 && r.top >= 146 && r.top < innerHeight - 90 && r.right > 100 && r.left < width() - 80 && !el.closest('[hidden], dialog');
    });
  }
  function framePose(cut = 72) {
    if (!anchor?.element.isConnected) return null;
    const r = anchor.element.getBoundingClientRect();
    if (r.top < 116 || r.top > innerHeight - 76 || r.right < 50 || r.left > width() - 50) return null;
    return { x: clamp(r.left + r.width * anchor.ratio - 36, 8, Math.max(8, width() - 80)), y: r.top - cut };
  }
  function returnToFloor() {
    anchor = null;
    visible = 72;
    point = floor();
    setState('idle');
    paint();
  }
  function peek() {
    const target = framePose(43);
    if (!target) { returnToFloor(); later(explore); return; }
    setState('peek');
    setMood('shy', 'Psst... can you find me?');
    moveTo(target, { visible: 43, duration: 460, hop: false }, () => later(() => {
      setState('hiding');
      setMood('curious', 'Stealth mode.');
      const tucked = framePose(0);
      if (!tucked) { returnToFloor(); later(explore); return; }
      moveTo(tucked, { visible: 0, duration: 420, hop: false }, () => later(() => {
        const revealed = framePose(43);
        if (!revealed) { returnToFloor(); later(explore); return; }
        setState('peek'); setMood('shy', 'You can see my ears!');
        moveTo(revealed, { visible: 43, duration: 460, hop: false }, () => later(explore, 6500));
      }, 1100));
    }, 3500));
  }
  function explore(forceFrame = false) {
    if (blocked()) return;
    const choices = candidateFrames();
    const alternatives = choices.filter(el => el !== lastFrame);
    const pool = alternatives.length ? alternatives : choices;
    visits += 1;
    if (pool.length && (forceFrame || visits % 3 !== 0)) {
      anchor = { element: pool[Math.floor(Math.random() * pool.length)], ratio: width() < 500 ? .68 : .78 };
      lastFrame = anchor.element;
      const target = framePose();
      setState('exploring'); setMood('curious', 'This looks like a good hiding spot.');
      moveTo(target, {}, () => { setState('perched'); later(peek, 1100); });
    } else {
      anchor = null; setState('exploring'); setMood('curious', 'Patrolling the portfolio.');
      moveTo({ x: point.x > width() / 2 ? 18 : Math.max(18, width() - 226), y: floor().y }, {}, () => { setState('idle'); later(explore, 4000); });
    }
  }
  function emerge(next, text) {
    napping = false;
    const target = framePose();
    setState('greeting');
    setMood(next, text, true);
    if (target) moveTo(target, { duration: 520 }, () => later(explore, 5000));
    else { visible = 72; paint(); later(explore, 5000); }
  }
  function interact(action) {
    if (dismissed && action !== 'away') return;
    const wasHidden = ['peek', 'hiding'].includes(state);
    stop();
    if (action === 'away') {
      dismissed = !dismissed;
      try { sessionStorage.setItem(hiddenKey, String(dismissed)); } catch { /* Optional preference. */ }
      napping = false;
      if (!dismissed) { returnToFloor(); setMood('happy', 'I missed you!', true); }
      awayButton.textContent = dismissed ? 'Bring Byte back' : 'Hide Byte';
      dock.querySelectorAll('.byte-panel__actions button').forEach(button => { button.disabled = dismissed; });
      sync(); return;
    }
    if (action === 'seek') {
      napping = false;
      setPanel(false);
      held = false;
      toggle.focus({ preventScroll: true });
      if (motionOff()) { setMood('curious', 'I will stay here while motion is paused.', true); return; }
      const choices = candidateFrames();
      if (!choices.length) { setState('greeting'); setMood('curious', 'Scroll to a portrait or project frame first.', true); later(explore); return; }
      announcement.textContent = 'Byte is hiding near a visible frame. Look for its blue ears!';
      explore(true); return;
    }
    if (action === 'nap') {
      if (napping) { napping = false; emerge('curious', 'Recharged and ready.'); }
      else {
        napping = true;
        returnToFloor();
        setState('sleeping'); setMood('sleepy', 'Power nap. Tap me to wake me.', true);
      }
      dock.querySelector('[data-byte-action="nap"]').textContent = napping ? 'Wake Byte' : 'Take a nap';
      return;
    }
    dock.querySelector('[data-byte-action="nap"]').textContent = 'Take a nap';
    if (wasHidden) { emerge('excited', 'You found me! Your turn to hide.'); return; }
    if (napping) { emerge('surprised', 'Oh! Hello. I was dreaming in binary.'); return; }
    if (action === 'treat') { affection = 0; emerge('excited', 'A data snack! Best. Human. Ever.'); }
    else { affection += 1; emerge(affection % 3 === 0 ? 'shy' : 'happy', affection % 3 === 0 ? 'My circuits are blushing.' : 'Purr.exe running. More, please.'); }
  }
  function setPanel(open) {
    panelOpen = open;
    panel.hidden = !open;
    if (open) dock.dataset.invited = 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close Byte companion controls' : 'Open Byte companion controls');
    sync();
  }
  function sync() {
    const obscured = overlay();
    pet.hidden = dismissed || obscured;
    dock.hidden = obscured;
    if (blocked()) {
      stop();
      if (motionOff() && anchor) returnToFloor();
      if (motionOff()) { pet.style.removeProperty('--byte-gaze-x'); pet.style.removeProperty('--byte-gaze-y'); }
      if (gazeFrame) cancelAnimationFrame(gazeFrame);
      gazeFrame = 0;
    } else if (!movement && !timer) {
      if (state === 'peek') later(explore, 6500);
      else later(explore);
    }
    updateLabel();
  }
  body.addEventListener('click', () => {
    const foundOrWaking = ['peek', 'hiding'].includes(state) || napping;
    setPanel(true);
    if (foundOrWaking) interact('pet');
    dock.querySelector('#byte-question')?.focus({ preventScroll: true });
  });
  dock.querySelector('.byte-dock__invite').addEventListener('click', () => {
    setPanel(true);
    dock.querySelector('#byte-question')?.focus({ preventScroll: true });
  });
  document.addEventListener('byte:chat', event => {
    const reactions = {
      thinking: ['curious', 'Let me check Jancee’s portfolio…'],
      answered: ['happy', 'Happy to help! Ask me another question.'],
      error: ['shy', 'A little connection hiccup. Try again?'],
      ready: ['curious', 'You can ask me about Jancee!']
    };
    const reaction = reactions[event.detail?.status];
    if (!reaction) return;
    if (event.detail.status !== 'thinking') napping = false;
    setMood(...reaction);
  });
  toggle.addEventListener('click', () => setPanel(!panelOpen));
  dock.addEventListener('click', event => {
    const action = event.target.closest('[data-byte-action]')?.dataset.byteAction;
    if (!action) return;
    if (action === 'close') { setPanel(false); toggle.focus({ preventScroll: true }); }
    else interact(action);
  });
  document.addEventListener('click', event => { if (panelOpen && !dock.contains(event.target) && !pet.contains(event.target)) setPanel(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && panelOpen) { setPanel(false); toggle.focus({ preventScroll: true }); } });
  pet.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    held = true; stop();
    if (mood === 'curious' && state === 'exploring') setMood('surprised', 'Oh! Hi there.');
  });
  pet.addEventListener('pointerleave', () => { held = pet.contains(document.activeElement); sync(); });
  pet.addEventListener('focusin', () => { held = true; stop(); });
  pet.addEventListener('focusout', event => { held = pet.contains(event.relatedTarget); sync(); });
  addEventListener('pointermove', event => {
    if (!finePointer.matches || motionOff() || document.hidden || pet.hidden || napping || event.pointerType === 'touch') return;
    gazePoint = { x: event.clientX, y: event.clientY };
    if (!gazeFrame) gazeFrame = requestAnimationFrame(() => {
      gazeFrame = 0;
      const facing = pet.dataset.facing === 'left' ? -1 : 1;
      pet.style.setProperty('--byte-gaze-x', `${clamp((gazePoint.x - point.x - 46) / 130, -1.6, 1.6) * facing}px`);
      pet.style.setProperty('--byte-gaze-y', `${clamp((gazePoint.y - point.y - 34) / 160, -1, 1)}px`);
    });
  }, { passive: true });
  function reposition() {
    scrollFrame = 0;
    if (anchor) {
      const cut = state === 'peek' ? 43 : state === 'hiding' ? 0 : 72;
      const target = framePose(cut);
      stop();
      if (target) { point = target; visible = cut; paint(); }
      else returnToFloor();
    } else {
      stop(); point = { x: clamp(point.x, 8, Math.max(8, width() - 80)), y: floor().y }; visible = 72; paint();
    }
    sync();
  }
  function queuePosition() { if (!scrollFrame) scrollFrame = requestAnimationFrame(reposition); }
  addEventListener('scroll', queuePosition, { passive: true });
  addEventListener('resize', queuePosition, { passive: true });
  addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open', 'aria-expanded'] });
  awayButton.textContent = dismissed ? 'Bring Byte back' : 'Hide Byte';
  dock.querySelectorAll('.byte-panel__actions button').forEach(button => { button.disabled = dismissed; });
  // The companion remains available immediately; roaming starts after visitor intent.
  const startExploration = () => {
    if (explorationReady) return;
    explorationReady = true;
    pet.dataset.engaged = 'true';
    removeEventListener('pointerdown', startExploration);
    removeEventListener('keydown', startExploration);
    removeEventListener('scroll', startExploration);
    sync();
  };
  addEventListener('pointerdown', startExploration, { passive: true });
  addEventListener('keydown', startExploration);
  addEventListener('scroll', startExploration, { passive: true });
  setState('idle'); setMood('curious', 'You can ask me about Jancee!'); paint(); sync();
})();
