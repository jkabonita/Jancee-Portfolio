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
  window.PortfolioProjectData = { load };
})();
