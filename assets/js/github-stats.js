(() => {
  'use strict';

  const section = document.querySelector('[data-github-stats]');
  if (!section) return;

  const username = section.dataset.githubUser;
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) return;

  const status = section.querySelector('[data-github-sync]');
  const metrics = ['repos', 'stars', 'followers', 'forks'];
  const cacheKey = `portfolio-github-stats-v1:${username}`;
  const maxAge = 30 * 60 * 1000;
  const format = new Intl.NumberFormat('en');
  let started = false;

  function valid(data) {
    return data && Number.isFinite(Date.parse(data.updatedAt)) &&
      metrics.every(key => Number.isSafeInteger(data[key]) && data[key] >= 0);
  }

  function render(data, state) {
    for (const key of metrics) {
      section.querySelector(`[data-github-metric="${key}"]`).textContent = format.format(data[key]);
    }
    section.dataset.githubState = state;
    section.dataset.githubUpdated = data.updatedAt;
    const time = document.createElement('time');
    time.dateTime = data.updatedAt;
    time.textContent = new Date(data.updatedAt).toLocaleString('en', {
      month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
    });
    status.replaceChildren('Synced ', time, ' · Public activity');
  }

  async function refresh() {
    if (started) return;
    started = true;

    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey));
      const age = Date.now() - Date.parse(cached?.updatedAt);
      if (valid(cached) && age >= 0 && age < maxAge &&
          Date.parse(cached.updatedAt) >= Date.parse(section.dataset.githubUpdated)) {
        render(cached, 'cached');
        return;
      }
    } catch { /* The HTML snapshot also works when storage is unavailable. */ }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    async function request(path) {
      const response = await fetch(`https://api.github.com/users/${username}${path}`, {
        signal: controller.signal,
        credentials: 'omit',
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!response.ok) throw new Error('GitHub statistics are unavailable.');
      return response.json();
    }

    try {
      const [profile, firstPage] = await Promise.all([
        request(''), request('/repos?type=owner&per_page=100&page=1')
      ]);
      if (profile.login?.toLowerCase() !== username.toLowerCase() ||
          !Number.isSafeInteger(profile.public_repos) || profile.public_repos < 0 ||
          !Array.isArray(firstPage)) throw new Error('Invalid GitHub response.');

      const repositories = [...firstPage];
      for (let page = 2; page <= Math.ceil(profile.public_repos / 100); page++) {
        const nextPage = await request(`/repos?type=owner&per_page=100&page=${page}`);
        if (!Array.isArray(nextPage)) throw new Error('Invalid repository response.');
        repositories.push(...nextPage);
      }
      // Do not publish partial totals if a repository changed visibility mid-request.
      if (repositories.length !== profile.public_repos) throw new Error('Incomplete repository response.');
      const totals = repositories.reduce((sum, repository) => {
        if (![repository.stargazers_count, repository.forks_count].every(value =>
          Number.isSafeInteger(value) && value >= 0)) throw new Error('Invalid repository totals.');
        sum.stars += repository.stargazers_count;
        sum.forks += repository.forks_count;
        return sum;
      }, { stars: 0, forks: 0 });
      const data = {
        repos: profile.public_repos,
        followers: profile.followers,
        ...totals,
        updatedAt: new Date().toISOString()
      };
      if (!valid(data)) throw new Error('Invalid GitHub statistics.');
      render(data, 'live');
      try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch { /* Optional cache. */ }
    } catch {
      section.dataset.githubState = 'snapshot';
      // Keep the dated values visible when offline, timed out, or rate-limited.
    } finally {
      clearTimeout(timeout);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      refresh();
    }, { rootMargin: '350px' });
    observer.observe(section);
  } else {
    refresh();
  }
})();
