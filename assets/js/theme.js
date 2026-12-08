(() => {
  'use strict';

  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'portfolio-theme-mode-v2';
  const modes = ['auto', 'light', 'dark'];
  const icons = {
    auto: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    dark: '<path d="M20.5 13.1A8.6 8.6 0 0 1 10.9 3.5a8.6 8.6 0 1 0 9.6 9.6Z"/>'
  };
  let mode = 'auto';
  try {
    const saved = localStorage.getItem(key);
    if (modes.includes(saved)) mode = saved;
  } catch { /* Device settings work even if storage is blocked. */ }

  function apply() {
    const theme = mode === 'auto' ? (system.matches ? 'dark' : 'light') : mode;
    root.dataset.theme = theme;
    root.dataset.themeMode = mode;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#0b1220' : '#f5f8ff';

    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    const label = mode[0].toUpperCase() + mode.slice(1);
    const next = modes[(modes.indexOf(mode) + 1) % modes.length];
    const action = next === 'auto' ? 'Follow device settings' : `Switch to ${next} mode`;
    button.setAttribute('aria-label', `Color theme: ${label}. ${action}`);
    button.title = `Color theme: ${label}${mode === 'auto' ? ' (follows your device)' : ''}. ${action}`;
    button.querySelector('svg').innerHTML = icons[mode];
    button.querySelector('.theme-mode-label').textContent = label;
  }

  // Apply before styles render to avoid a light flash on dark devices.
  apply();
  system.addEventListener('change', () => { if (mode === 'auto') apply(); });
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    mode = modes.includes(event.newValue) ? event.newValue : 'auto';
    apply();
  });
  window.addEventListener('pageshow', () => {
    try {
      const saved = localStorage.getItem(key);
      mode = modes.includes(saved) ? saved : 'auto';
    } catch { /* Keep the current mode when storage is blocked. */ }
    apply();
  });
  function ready() {
    const button = document.querySelector('.theme-toggle');
    button?.addEventListener('click', () => {
      mode = modes[(modes.indexOf(mode) + 1) % modes.length];
      try { localStorage.setItem(key, mode); } catch { /* Optional preference. */ }
      apply();
    });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
})();
