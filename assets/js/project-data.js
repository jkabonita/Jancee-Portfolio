(() => {
  'use strict';
  const url = new URL('../data/projects.json?v=20261204-perf1', document.currentScript.src);
  let pending;
  let loaded;
  function load() {
    if (loaded) return Promise.resolve(loaded);
    if (!pending) pending = fetch(url).then(response => {
      if (!response.ok) throw new Error('Case study data could not be loaded.');
      return response.json();
    }).then(projects => {
      if (!Array.isArray(projects) || !projects.every(project => project.id && project.title)) throw new Error('Invalid project data.');
      // Project assets must resolve from both root pages and /projects/[slug].
      for (const project of projects) {
        for (const asset of [...(project.gallery || []), ...(project.organizationLogos || [])]) {
          for (const key of ['src', 'thumbnail']) if (asset[key]?.startsWith('assets/')) asset[key] = '/' + asset[key];
        }
      }
      loaded = projects;
      window.PORTFOLIO_PROJECTS = projects;
      return projects;
    }).catch(error => { pending = null; throw error; });
    return pending;
  }
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function referencesMarkup(project) {
    const reference = project.academicReference;
    if (!reference) return '';
    const links = reference.links.filter(source => { try { return new URL(source.url).protocol === 'https:'; } catch { return false; } });
    return `<section class="dialog-section"><h3>Academic reference</h3><p>${escapeHtml(reference.authorship)}</p><p>${escapeHtml(reference.citation)}</p><p>${escapeHtml(reference.summary)}</p><p>${escapeHtml(reference.holding)} · Call number: ${escapeHtml(reference.callNumber)} · ${escapeHtml(reference.extent)}</p><p>Source: ${escapeHtml(reference.source)} · Record ${escapeHtml(reference.recordId)} · Reviewed ${escapeHtml(reference.reviewedOn)}</p><div class="project-evidence-links">${links.map(source => `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)} ↗</a>`).join('')}</div></section>`;
  }
  window.PortfolioProjectData = { load, referencesMarkup };
})();
