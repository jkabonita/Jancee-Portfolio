(() => {
  'use strict';

  const shareIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/></svg>';
  const linkIcon = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7 .1l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7-.1l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  let projects = new Map();
  let viewer;
  let openProject;
  let activeProjectId = null;
  let syncingRoute = false;
  let toast;
  let toastTimer;
  const buttonTimers = new WeakMap();

  function projectUrl(id) {
    const url = new URL(`/projects/${encodeURIComponent(id)}`, window.location.origin);
    return url.href;
  }

  function legacyProjectId(url) {
    if (!/(?:^|\/)projects(?:\.html)?\/?$/.test(url.pathname)) return null;
    try {
      const id = decodeURIComponent(url.hash.slice(1));
      return projects.has(id) ? id : null;
    } catch (_) {
      return null;
    }
  }

  function withoutProject(urlValue, id) {
    const url = new URL(urlValue);
    url.searchParams.delete('project');
    if (legacyProjectId(url) === id) url.hash = '';
    return url.href;
  }

  function makeShareButton(project, inViewer = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = inViewer ? 'button button-text project-share-button' : 'project-share-button';
    button.dataset.shareProject = project.id;
    button.setAttribute('aria-label', `Share ${project.title}`);
    button.innerHTML = `${shareIcon}<span>${inViewer ? 'Share project' : 'Share'}</span>`;
    return button;
  }

  function feedback(message, button, manualUrl = '') {
    let status = button.closest('.project-sharing-tools')?.querySelector('.project-share-feedback');
    if (!status) {
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'project-share-toast project-share-feedback';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        toast.hidden = true;
        document.body.append(toast);
      }
      status = toast;
      clearTimeout(toastTimer);
      if (!manualUrl) toastTimer = setTimeout(() => { toast.hidden = true; }, 5000);
    }
    status.replaceChildren(document.createTextNode(message));
    status.hidden = false;
    if (manualUrl) {
      const input = document.createElement('input');
      input.type = 'url';
      input.readOnly = true;
      input.value = manualUrl;
      input.setAttribute('aria-label', 'Project link to copy');
      input.addEventListener('focus', () => input.select());
      status.append(input);
      input.focus();
      input.select();
    }
  }

  async function copyLink(url) {
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch (_) {
      // Support older browsers and local previews without the Clipboard API.
      const field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('aria-label', 'Project link');
      field.style.cssText = 'position:fixed;left:-9999px;top:0';
      (viewer?.open ? viewer : document.body).append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch (_) { /* Offer a selectable URL below. */ }
      field.remove();
      return copied;
    }
  }

  async function shareProject(button) {
    const project = projects.get(button.dataset.shareProject);
    if (!project || button.disabled) return;
    const url = projectUrl(project.id);
    const label = button.querySelector('span');
    const defaultLabel = button.closest('.project-sharing-tools') ? 'Share project' : 'Share';
    clearTimeout(buttonTimers.get(button));
    button.disabled = true;
    let resultLabel = defaultLabel;
    try {
      let shared = false;
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: `${project.title} | Portfolio case study`, text: project.subtitle, url });
          shared = true;
        } catch (error) {
          if (error.name === 'AbortError') {
            feedback('Sharing canceled. You can share this project again at any time.', button);
            return;
          }
          // Unsupported share targets fall back to copying the same direct link.
        }
      }
      if (shared) {
        resultLabel = 'Shared';
        feedback(`${project.title} shared.`, button);
      } else if (await copyLink(url)) {
        resultLabel = 'Link copied';
        feedback(`Link to ${project.title} copied. It opens this case study directly.`, button);
      } else {
        feedback('Copy this direct project link:', button, url);
      }
    } finally {
      button.disabled = false;
      label.textContent = resultLabel;
      if (document.activeElement?.tagName !== 'INPUT') button.focus({ preventScroll: true });
      buttonTimers.set(button, setTimeout(() => { label.textContent = defaultLabel; }, 3000));
    }
  }

  function opened(project) {
    if (!projects.has(project.id)) return;
    projects.set(project.id, project);
    const previousId = activeProjectId;
    activeProjectId = project.id;
    const subtitle = document.querySelector('#dialog-content .dialog-subtitle');
    if (subtitle) {
      const tools = document.createElement('div');
      tools.className = 'project-sharing-tools';
      tools.append(makeShareButton(project, true));
      const permalink = document.createElement('a');
      permalink.className = 'project-permalink';
      permalink.href = projectUrl(project.id);
      permalink.setAttribute('aria-label', `Direct link to ${project.title}`);
      permalink.innerHTML = `${linkIcon}<span>Direct link</span>`;
      tools.append(permalink);
      const status = document.createElement('p');
      status.className = 'project-share-feedback';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      status.hidden = true;
      tools.append(status);
      subtitle.after(tools);
    }
    const url = new URL(window.location.href);
    if (!syncingRoute && url.searchParams.get('project') !== project.id) {
      const returnUrl = withoutProject(url.href, previousId || project.id);
      url.searchParams.set('project', project.id);
      history.pushState({ ...history.state, portfolioProject: project.id, portfolioProjectReturn: returnUrl }, '', url.href);
    }
  }

  function closed() {
    const id = activeProjectId;
    activeProjectId = null;
    if (syncingRoute || !id) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get('project') !== id && legacyProjectId(url) !== id) return;
    if (history.state?.portfolioProject === id && history.state?.portfolioProjectReturn) {
      history.back();
    } else {
      history.replaceState(history.state, '', withoutProject(url.href, id));
    }
  }

  async function syncFromLocation() {
    // A static case study already contains the full article. Old query strings
    // forwarded by redirects must not open a second copy in a dialog.
    if (document.querySelector('[data-case-study]')) return;
    const url = new URL(window.location.href);
    const id = url.searchParams.get('project') || legacyProjectId(url);
    if (projects.has(id)) {
      if (activeProjectId === id && viewer.open) return;
      syncingRoute = true;
      try { await openProject(id); } finally { syncingRoute = false; }
    } else if (activeProjectId) {
      // History navigation should dismiss both layers if a project photo is open.
      activeProjectId = null;
      document.querySelector('.project-image-dialog[open]')?.close();
      if (viewer.open) viewer.close();
    }
  }

  function init(config) {
    if (!config.dialog || !config.openProject) return;
    viewer = config.dialog;
    openProject = config.openProject;
    projects = new Map((window.PORTFOLIO_PROJECTS || []).map(project => [project.id, project]));
    const current = projects.get(document.querySelector('[data-case-study]')?.dataset.caseStudy);
    if (current) document.querySelector('.case-heading')?.append(makeShareButton(current));
    document.querySelectorAll('.project-actions').forEach(actions => {
      const id = actions.querySelector('[data-project]')?.dataset.project;
      const project = projects.get(id);
      if (project && !actions.querySelector('[data-share-project]')) actions.append(makeShareButton(project));
    });
    document.addEventListener('click', event => {
      const button = event.target.closest('button[data-share-project]');
      if (button) shareProject(button);
    });
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    syncFromLocation();
  }

  window.PortfolioProjectSharing = { init, opened, closed };
})();
