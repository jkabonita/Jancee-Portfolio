(() => {
  'use strict';
  const dock = document.querySelector('.byte-dock');
  if (!dock) return;
  const form = dock.querySelector('.byte-chat__form');
  const input = dock.querySelector('#byte-question');
  const log = dock.querySelector('.byte-chat__messages');
  const status = dock.querySelector('.byte-chat__status');
  const send = form.querySelector('button[type="submit"]');
  const suggestions = dock.querySelector('.byte-chat__suggestions');
  const clear = dock.querySelector('.byte-chat__clear');
  const stop = dock.querySelector('.byte-chat__stop');
  const retry = dock.querySelector('.byte-chat__retry');
  const storageKey = 'portfolio-byte-chat-v2';
  const greeting = log.querySelector('[data-role=assistant]').textContent;
  let history = [];
  let transcript = [];
  let busy = false;
  let controller = null;
  let stopped = false;
  let lastQuestion = '';
  const react = value => document.dispatchEvent(new CustomEvent('byte:chat', { detail: { status: value } }));
  const scrollLog = () => { log.scrollTop = log.scrollHeight; };
  function safeSources(sources) {
    return Array.isArray(sources) ? sources.filter(s => s && typeof s.title === 'string' && s.title.length <= 150 && typeof s.url === 'string' && /^\/(?:about|experience(?:#[\w-]+)?|projects(?:\/[\w-]+)?|#stack)$/.test(s.url)).slice(0, 4) : [];
  }
  function message(role, text, sources = [], save = true) {
    const item = document.createElement('div');
    item.className = 'byte-chat__message';
    item.dataset.role = role;
    // Provider and visitor text is always rendered as text, never HTML.
    item.textContent = role === 'assistant' ? text.split(String.fromCodePoint(8212)).map(part => part.trim()).join(', ') : text;
    const links = safeSources(sources);
    if (role === 'assistant' && links.length) {
      const nav = document.createElement('nav');
      nav.className = 'byte-chat__sources';
      nav.setAttribute('aria-label', 'Related portfolio pages');
      for (const source of links) {
        const a = document.createElement('a');
        a.href = source.url;
        a.textContent = source.title + ' ↗';
        nav.append(a);
      }
      item.append(nav);
    }
    log.append(item);
    while (log.children.length > 20) log.firstElementChild.remove();
    if (save) {
      transcript = [...transcript, { role, text, sources: links }].slice(-20);
      persist();
    }
    scrollLog();
    return item;
  }
  function persist() {
    try { sessionStorage.setItem(storageKey, JSON.stringify({ history, transcript })); } catch { /* Optional tab-only continuity. */ }
  }
  function restore() {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (!raw || raw.length > 75000) return;
      const data = JSON.parse(raw);
      if (!Array.isArray(data.history) || !Array.isArray(data.transcript)) return;
      const recent = data.history.slice(-6);
      if (recent.length % 2 || recent.some((m, i) => m.role !== (i % 2 ? 'assistant' : 'user') || typeof m.content !== 'string' || !m.content.trim() || m.content.length > (m.role === 'user' ? 900 : 2600))) return;
      history = recent;
      transcript = data.transcript.slice(-20).filter(m => ['user', 'assistant'].includes(m.role) && typeof m.text === 'string' && m.text.length <= 2600);
      if (transcript.length) {
        log.replaceChildren();
        transcript.forEach(m => message(m.role, m.text, m.sources, false));
        suggestions.hidden = true;
      }
    } catch { /* Corrupt or unavailable storage must not prevent chatting. */ }
  }
  function setBusy(value) {
    busy = value;
    send.disabled = value;
    send.textContent = value ? 'Thinking…' : 'Send ↗';
    input.readOnly = value;
    clear.disabled = value;
    stop.hidden = !value;
    suggestions.querySelectorAll('button').forEach(button => { button.disabled = value; });
    dock.dataset.chatBusy = String(value);
    log.setAttribute('aria-busy', String(value));
  }
  async function ask(question) {
    const text = question.trim();
    if (busy || !text || text.length > 900) return;
    lastQuestion = text;
    stopped = false;
    retry.hidden = true;
    const requestHistory = [...history.slice(-6), { role: 'user', content: text }];
    if (transcript.at(-1)?.role !== 'user' || transcript.at(-1).text !== text) message('user', text);
    input.value = '';
    suggestions.hidden = true;
    status.textContent = 'Byte is thinking…';
    setBusy(true);
    react('thinking');
    controller = new AbortController();
    const timeout = setTimeout(() => controller?.abort(), 25000);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: requestHistory }), signal: controller.signal
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Byte couldn’t connect. Please try again.');
      if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('I couldn’t finish that answer. Please try again.');
      history = [...requestHistory, { role: 'assistant', content: data.reply }].slice(-6);
      message('assistant', data.reply, data.sources);
      status.textContent = '';
      react('answered');
    } catch (error) {
      status.textContent = stopped ? 'Stopped. You can edit your question or try again.' : error.name === 'AbortError' ? 'That took too long. Please try again.' : error instanceof TypeError || error instanceof SyntaxError ? 'I couldn’t connect. Please try again in a moment.' : error.message;
      input.value = text;
      retry.hidden = stopped;
      react(stopped ? 'ready' : 'error');
    } finally {
      clearTimeout(timeout);
      controller = null;
      setBusy(false);
      // Keep the visitor's focus and scroll position where they left them.
      scrollLog();
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); ask(input.value); });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); form.requestSubmit(); }
  });
  suggestions.addEventListener('click', event => {
    const button = event.target.closest('[data-byte-question]');
    if (button) ask(button.dataset.byteQuestion);
  });
  stop.addEventListener('click', () => { stopped = true; controller?.abort(); });
  retry.addEventListener('click', () => ask(input.value.trim() || lastQuestion));
  clear.addEventListener('click', () => {
    if (busy) return;
    history = [];
    transcript = [];
    log.replaceChildren();
    message('assistant', greeting);
    status.textContent = '';
    input.value = '';
    suggestions.hidden = false;
    retry.hidden = true;
    react('ready');
    input.focus({ preventScroll: true });
  });
  const slug = location.pathname.match(/^\/projects\/([\w-]+)/)?.[1];
  if (slug) {
    const title = document.querySelector('main h1')?.textContent.trim();
    if (title) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'About ' + title;
      button.dataset.byteQuestion = 'Explain Jancee’s work on ' + title + ', the technology and documented status.';
      suggestions.prepend(button);
    }
  }
  restore();
  addEventListener('pagehide', () => controller?.abort());
})();
