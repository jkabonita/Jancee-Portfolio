import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { test } from 'node:test';
import { SITE_URL, HOME_TITLE, HOME_DESCRIPTION, isProduction, metadata, robots, sitemap } from './seo.mjs';

const projects = JSON.parse(await readFile(new URL('../assets/data/projects.json', import.meta.url), 'utf8'));
const read = file => readFile(new URL('../dist/' + file, import.meta.url), 'utf8');
const text = html => html.replace(/&amp;/g, '&').replace(/&#39;/g, "'");
const tags = (html, name) => [...html.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'gi'))].map(match => {
  const attributes = {};
  for (const [, key, value] of match[0].matchAll(/([\w:-]+)="([^"]*)"/g)) attributes[key] = text(value);
  return attributes;
});

test('built pages expose unique metadata and valid, sized images before JavaScript', async () => {
  const pages = ['index.html', 'about.html', 'projects.html', 'experience.html', ...projects.map(p => 'projects/' + p.id + '.html')];
  const titles = new Set();
  for (const file of pages) {
    const html = await read(file);
    const title = text(html.match(/<title>(.*?)<\/title>/s)[1]);
    assert(!titles.has(title), 'Duplicate title: ' + file); titles.add(title);
    const meta = tags(html, 'meta');
    const get = key => meta.find(tag => tag.name === key || tag.property === key)?.content;
    const route = file === 'index.html' ? '' : '/' + file.replace(/\.html$/, '');
    const canonical = tags(html, 'link').filter(tag => tag.rel === 'canonical');
    assert.equal(canonical.length, 1, file);
    assert.equal(canonical[0].href, SITE_URL + route, file);
    assert.equal(get('og:url'), canonical[0].href, file);
    assert.equal(get('og:title'), title, file);
    assert.equal(get('og:description'), get('description'), file);
    assert.equal(get('twitter:card'), 'summary_large_image', file);
    assert.equal(get('twitter:title'), title, file);
    assert.equal(get('robots'), 'index, follow, max-image-preview:large', file);
    assert(get('og:image').startsWith(SITE_URL + '/assets/'), file);
    assert(get('og:site_name'), file);
    assert(!/<img[^>]*id="project-image-full"/i.test(html), file);
    for (const image of tags(html, 'img')) {
      assert(image.src?.trim() && image.alt?.trim(), file + ': invalid image');
      assert(Number(image.width) > 0 && Number(image.height) > 0, file + ': unsized image');
      await access(new URL('../dist/' + image.src.replace(/^\//, ''), import.meta.url));
    }
    if (file.startsWith('projects/')) {
      const project = projects.find(p => file === 'projects/' + p.id + '.html');
      assert(html.includes('<h1>' + project.title + '</h1>'), file);
      for (const heading of ['The problem', 'My contribution', 'Architecture &amp; trade-offs', 'Results &amp; evidence']) {
        assert(html.includes('<h2>' + heading + '</h2>'), file + ': ' + heading);
      }
      assert(text(html).includes(project.tradeoff), file);
      assert.equal(tags(html, 'h1').length, 1, file);
      for (const script of tags(html, 'script').filter(script => script.src)) {
        assert(script.src.startsWith('/assets/'), file + ': relative script ' + script.src);
        await access(new URL('../dist' + script.src, import.meta.url));
      }
    }
  }
  const html = await read('index.html');
  assert.equal(text(html.match(/<title>(.*?)<\/title>/s)[1]), HOME_TITLE);
  assert(HOME_DESCRIPTION.length >= 150 && HOME_DESCRIPTION.length <= 160);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(schema['@context'], 'https://schema.org');
  const person = schema['@graph'].find(item => item['@type'] === 'Person');
  assert.equal(person.name, 'Jancee Kenn Escuro Abonita');
  assert(person.alternateName.includes('Jancee Kenn E. Abonita'));
  assert(person.alternateName.includes('Jancee Kenn Abonita'));
  for (const alias of ['Jancee', 'Jancee Kenn', 'Jancee Kenn Escuro']) assert(person.alternateName.includes(alias));
  assert.equal(person.url, SITE_URL);
  assert(person.image.startsWith(SITE_URL + '/assets/'));
  for (const url of person.sameAs) assert(html.includes(url), 'Social profile missing from homepage: ' + url);
  assert(schema['@graph'].some(item => item['@type'] === 'WebSite'));
});

test('JPCS uniform portraits are visible, identified and discoverable as profile images', async () => {
  const about = await read('about.html');
  const experience = await read('experience.html');
  const sitemapXml = await read('sitemap.xml');
  const data = JSON.parse(about.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const person = data['@graph'].find(item => item['@type'] === 'Person');
  const images = data['@graph'].filter(item => item['@type'] === 'ImageObject');
  assert.equal(images.length, 2);
  assert.equal(tags(about, 'meta').find(tag => tag.property === 'og:image').content,
    SITE_URL + '/assets/portraits/jancee-leadership-640.webp');
  assert.equal(tags(experience, 'meta').find(tag => tag.property === 'og:image').content,
    SITE_URL + '/assets/portraits/jancee-leadership-640.webp');
  for (const item of images) {
    assert.equal(item.creator['@id'], person['@id']);
    assert.equal(item.about['@id'], person['@id']);
    assert.equal(item.width, 640);
    assert.equal(item.height, 780);
    assert(about.includes('id="' + item['@id'].split('#')[1] + '"'));
    assert(tags(about, 'img').some(image => SITE_URL + image.src === item.url && image.alt.startsWith('Jancee Kenn Escuro Abonita')));
    await access(new URL('../dist/' + item.contentUrl.slice(SITE_URL.length + 1), import.meta.url));
    assert(sitemapXml.includes('<image:loc>' + item.url + '</image:loc>'));
  }
  const aboutImages = [...sitemapXml.matchAll(/<image:image><image:loc>(.*?)<\/image:loc><\/image:image>/g)].map(match => match[1]);
  assert(images.every(item => aboutImages.includes(item.url)));
});

test('visible work history and structured dates agree across career pages', async () => {
  const roles = [
    ['Web Application Developer', '2026-07', '2026-10'],
    ['Lead Technical Programmer', '2024-08', '2026-07'],
    ['Software Engineer Intern', '2026-03', '2026-04']
  ];
  const experience = await read('experience.html');
  for (const file of ['index.html', 'about.html', 'experience.html']) {
    const html = await read(file);
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const person = data.about || data['@graph'].find(item => item['@type'] === 'Person');
    assert.deepEqual(person.worksFor.map(job => [job.roleName, job.startDate, job.endDate]), roles);
    assert.equal(person.worksFor[1].worksFor.name, 'Camarines Sur Polytechnic Colleges');
    const body = html.split('<main')[1].split('</main>')[0];
    const headers = [...body.matchAll(/<h3>(?:<a [^>]*>)?([^<]+)/g)].map(m => m[1]);
    assert.deepEqual(headers.filter(name => roles.some(([title]) => name === title)), roles.map(([title]) => title));
    for (const job of person.worksFor) {
      assert(body.includes('datetime="' + job.startDate + '"') && body.includes('datetime="' + job.endDate + '"'));
      assert(experience.includes('id="' + new URL(job.url).hash.slice(1) + '"'));
    }
    for (const award of person.award) assert(body.includes(award));
  }
  assert(experience.includes('id="lead-developer-sas"'), 'Preserve the old bookmark');
  for (const file of ['projects.html', 'projects/dejavote.html', 'projects/ssc-website.html']) {
    const html = await read(file);
    assert.match(html, /Lead Technical Programmer/);
    assert.doesNotMatch(html, /lead developer/i);
  }
});

test('achievement links and credit are readable before JavaScript runs', async () => {
  const html = await read('experience.html');
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const section = html.match(/<section [^>]*id="achievements"[^>]*>(.*?)<\/section>/s)[1];
  assert.equal(data.mainEntity.numberOfItems, 5);
  assert.equal(data.mainEntity.itemListElement.length, 5);
  assert(!data.about.award.some(name => name.includes('Infrastructure')));
  for (const item of data.mainEntity.itemListElement) {
    const hash = new URL(item.url).hash;
    assert(section.includes('href="' + hash + '"'));
    assert(html.includes('id="' + hash.slice(1) + '"'));
    assert(text(section).includes(item.name) && text(section).includes(item.description));
  }
  for (const name of ['index', 'about', 'projects', ...projects.map(p => 'projects/' + p.id)]) {
    assert((await read(name + '.html')).includes('href="/experience#achievements"'));
  }
});

test('sitemap contains only real canonical pages and robots references it', async () => {
  const xml = await read('sitemap.xml');
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(urls.length, projects.length + 4);
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) {
    assert(url.startsWith(SITE_URL));
    const route = url.slice(SITE_URL.length);
    await read(route ? route.slice(1) + '.html' : 'index.html');
  }
  assert.equal([...xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].length, urls.length);
  assert.equal(xml, sitemap(projects));
  assert.doesNotMatch(xml, /<priority>|<changefreq>|<loc>[^<]*[?#]/);
  assert.equal(await read('robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE_URL + '/sitemap.xml\n');
});

test('professional identity and project evidence are consistent in visible HTML and structured data', async () => {
  const home = await read('index.html');
  const about = await read('about.html');
  const schemaOf = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const graph = schemaOf(about)['@graph'];
  const person = graph.find(entity => entity['@type'] === 'Person');
  const page = graph.find(entity => entity['@type'] === 'ProfilePage');
  const website = schemaOf(home)['@graph'].find(entity => entity['@type'] === 'WebSite');
  assert.equal(person.jobTitle, 'Junior Full-Stack Engineer');
  assert(home.includes(person.jobTitle));
  assert.equal(person.sameAs.length, 5);
  assert.deepEqual(person.sameAs.map(url => new URL(url).hostname).sort(),
    ['github.com', 'www.facebook.com', 'www.instagram.com', 'www.linkedin.com', 'www.tiktok.com']);
  for (const url of person.sameAs) assert(tags(home, 'a').some(a => a.href === url && a.rel?.includes('me')), url);
  assert.equal(website.name, person.name);
  assert.deepEqual(website.alternateName, person.alternateName);
  assert(website.alternateName.includes('jkabonita'));
  assert.equal(page.mainEntity['@id'], person['@id']);
  assert.equal(person.mainEntityOfPage['@id'], page['@id']);
  assert.equal(page.url, SITE_URL + '/about');
  assert(about.includes('<h1>' + person.name + '</h1>'));
  assert(about.includes(person.description));
  assert(home.includes('href="/about"'));
  for (const url of person.sameAs) assert(about.includes('href="' + url + '"'));
  for (const project of projects) {
    const html = await read('projects/' + project.id + '.html');
    const schema = schemaOf(html);
    assert.equal(schema.about.name, project.title);
    assert.equal(schema.about['@type'], 'SoftwareSourceCode');
    assert.equal(schema.about.codeRepository, project.githubUrl.split('#')[0]);
    assert.equal(schema.mainEntity['@id'], schema.about['@id']);
    assert.deepEqual(schema.about.programmingLanguage, project.languages);
    if (project.liveUrl) assert(tags(html, 'a').some(a => a.href === project.liveUrl));
    assert.equal(schema.about.sameAs, project.liveUrl || undefined);
    assert(tags(html, 'a').some(a => a.href === project.githubUrl), project.id);
    for (const source of project.evidence || []) {
      assert(tags(html, 'a').some(a => a.href === source.url), source.label);
    }
    assert.equal(schema.author['@id'], person['@id']);
    assert(html.includes('href="/about" rel="author"'));
  }
});

test('explicit preview environments cannot be indexed, even with a primary domain', () => {
  assert.equal(isProduction({ VERCEL_ENV: 'preview', VERCEL_PROJECT_PRODUCTION_URL: 'jancee.vercel.app' }), false);
  assert.equal(isProduction({ VERCEL_ENV: 'development' }), false);
  assert.equal(isProduction({ VERCEL_ENV: 'production' }), true);
  const previous = process.env.VERCEL_ENV;
  try {
    process.env.VERCEL_ENV = 'preview';
    assert(robots().includes('Disallow: /'));
    assert(metadata('<head></head>', { title: 'Preview', description: 'Preview' }).includes('noindex, nofollow'));
  } finally { if (previous === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = previous; }
});

test('PRODAXSYS exposes the catalog citation and all source views without JavaScript', async () => {
  const project = projects.find(project => project.id === 'prodaxsys');
  const reference = project.academicReference;
  const html = await read('projects/prodaxsys.html');
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert(html.includes('id="academic-reference"'));
  assert(html.includes('href="#academic-reference"'));
  for (const source of reference.links) assert(html.includes('href="' + source.url + '"'));
  assert.deepEqual(schema.citation.author.map(author => author.name), reference.authors);
  assert.equal(schema.citation.author[0].name, 'Jancee Kenn E. Abonita');
  assert.equal(schema.citation['@type'], 'Thesis');
  assert.equal(schema.citation.datePublished, '2025');
  assert.equal(schema.citation.name, reference.title);
  assert.equal(schema.citation.url, reference.links[0].url);
  const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  for (const detail of [reference.authorship, reference.callNumber, reference.extent, reference.source, reference.summary]) assert(text(visible).includes(detail));
  assert(visible.includes('2025'));
  assert(html.includes(project.seoTitle.replace(/&/g, '&amp;')));
  assert(html.includes(project.seoDescription));
});

test('optional Google verification token renders safely in the head', () => {
  const previous = process.env.GOOGLE_SITE_VERIFICATION;
  try {
    delete process.env.GOOGLE_SITE_VERIFICATION;
    assert(!metadata('<head></head>', { title: 'Home', description: 'Home' }).includes('google-site-verification'));
    process.env.GOOGLE_SITE_VERIFICATION = 'token-123"><script>alert(1)</script>';
    const html = metadata('<head></head>', { title: 'Home', description: 'Home' });
    assert(html.includes('name="google-site-verification"'));
    assert(html.includes('token-123&quot;&gt;&lt;script&gt;'));
    assert(!html.includes('<script>alert'));
  } finally { if (previous === undefined) delete process.env.GOOGLE_SITE_VERIFICATION; else process.env.GOOGLE_SITE_VERIFICATION = previous; }
});

test('catalog structured data describes exactly the visible canonical projects', async () => {
  const html = await read('projects.html');
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(schema['@type'], 'CollectionPage');
  assert.equal(schema.mainEntity.numberOfItems, projects.length);
  assert.equal(schema.mainEntity.itemListElement.length, projects.length);
  for (const [index, project] of projects.entries()) {
    const entry = schema.mainEntity.itemListElement[index];
    assert.equal(entry.position, index + 1);
    assert.equal(entry.item.name, project.title);
    assert.equal(entry.item.url, SITE_URL + '/projects/' + project.id);
    assert(html.includes('href="/projects/' + project.id + '"'));
  }
  const experience = await read('experience.html');
  const credentials = JSON.parse(experience.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(credentials.url, SITE_URL + '/experience');
  assert.equal(credentials.about.name, 'Jancee Kenn Escuro Abonita');
});

test('project case studies expose their source repositories and public pages omit résumé downloads', async () => {
  const pages = ['index', 'projects', 'experience', 'about', '404', ...projects.map(p => 'projects/' + p.id)];
  for (const name of pages) {
    const html = await read(name + '.html');
    assert.doesNotMatch(html, /resume\.pdf|résumé/i, name);
    const project = projects.find(item => 'projects/' + item.id === name);
    if (project?.githubUrl) {
      assert(html.includes('href="' + project.githubUrl + '"'), name);
      assert(html.includes('Source code and README'), name);
    }
    if (name !== '404') {
      assert(tags(html, 'a').some(a => a.href === 'https://github.com/jkabonita' && a.rel?.includes('me')), name);
    }
    assert.equal(html.includes('Open a case study for screenshots, the full stack, outcomes, and its source repository.'), name === 'projects', name);
  }
  const [assistant] = (await read('index.html')).match(/assets\/js\/ask-byte\.[a-f0-9]+\.js/) || [];
  assert(assistant);
  assert.doesNotMatch(await read(assistant), /resume\.pdf|résumé/i);
  await assert.rejects(access(new URL('../dist/Jancee-Kenn-E-Abonita-Resume.pdf', import.meta.url)), { code: 'ENOENT' });
});

test('case studies have real section links, breadcrumbs, and unique full-size social cards', async () => {
  const social = new Set();
  for (const project of projects) {
    const html = await read('projects/' + project.id + '.html');
    assert(html.includes('aria-label="Breadcrumb"'));
    assert(html.includes('aria-label="Case study sections"'));
    const contents = html.match(/<details class="case-contents"[\s\S]*?<\/details>/)[0];
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
    for (const [, id] of contents.matchAll(/href="#([^"]+)"/g)) assert(ids.has(id), project.id + ': broken section link ' + id);
    assert(html.includes('href="/projects">Explore all projects ↗</a>'));
    const image = tags(html, 'meta').find(tag => tag.property === 'og:image').content;
    assert(!social.has(image), 'Repeated project share image'); social.add(image);
    const bytes = await readFile(new URL('../dist/' + image.slice(SITE_URL.length + 1), import.meta.url));
    assert.equal(bytes.readUInt32BE(16), 1200);
    assert.equal(bytes.readUInt32BE(20), 630);
    assert(html.includes('href="/assets/js/case-navigation.') || tags(html, 'script').some(script => script.src?.includes('/case-navigation.')));
  }
});

test('production pages use one fingerprinted stylesheet while preserving no-script navigation', async () => {
  for (const file of ['index.html', 'projects.html', 'experience.html', 'about.html', 'projects/ecoprint.html']) {
    const html = await read(file);
    const styles = tags(html, 'link').filter(tag => tag.rel === 'stylesheet');
    assert.equal(styles.length, 1, file);
    assert.match(styles[0].href, /^\/assets\/css\/page\.[a-f0-9]{12}\.css$/);
    const css = await readFile(new URL('../dist' + styles[0].href, import.meta.url), 'utf8');
    assert(css.includes('--paper:'));
    assert(css.includes('@font-face'));
    assert(css.includes('.project-search-field'));
    for (const [, asset] of css.matchAll(/url\("(\/assets\/[^"?#]+)"\)/g)) await access(new URL('../dist' + asset, import.meta.url));
    assert(html.includes('<noscript>'));
    assert(html.includes('#mobile-nav[hidden]'));
  }
});

test('image sitemap references existing case-study assets and valid modification dates', async () => {
  const xml = await read('sitemap.xml');
  assert(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
  for (const [, image] of xml.matchAll(/<image:loc>(.*?)<\/image:loc>/g)) await access(new URL('../dist/' + image.slice(SITE_URL.length + 1), import.meta.url));
  for (const [, date] of xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(date).toISOString().slice(0, 10), date);
    assert(Date.parse(date) <= Date.now(), 'Future modification date');
  }
});


test('PesoLens is featured with a live link and all five original captures', async () => {
  const project = projects.find(item => item.id === 'pesolens');
  const page = await read('projects/pesolens.html');
  assert((await read('index.html')).includes('href="/projects/pesolens"'));
  assert(page.includes('href="' + project.liveUrl + '"'));
  assert.equal(project.gallery.length, 5);
  for (const shot of project.gallery) {
    assert(page.includes('href="/' + shot.src + '"'));
    await access(new URL('../dist/' + shot.src, import.meta.url));
    await access(new URL('../dist/' + shot.thumbnail, import.meta.url));
  }
});

test('public pages have one headline, distinct descriptions and working internal destinations', async () => {
  const routes = ['', 'about', 'projects', 'experience', ...projects.map(p => 'projects/' + p.id)];
  const pages = new Map(await Promise.all(routes.map(async route => ['/' + route, await read((route || 'index') + '.html')])));
  const descriptions = new Set();
  for (const [path, html] of pages) {
    assert.equal(tags(html, 'h1').length, 1, path);
    assert.doesNotMatch(html, /—|&mdash;|&#8212;|&#x2014;/i, path);
    const descriptionsOnPage = tags(html, 'meta').filter(tag => tag.name === 'description');
    assert.equal(descriptionsOnPage.length, 1, path);
    descriptions.add(descriptionsOnPage[0].content);
    for (const { href } of tags(html, 'a')) {
      if (!href || !/^[#/?]/.test(href) || href.startsWith('/assets/')) continue;
      const url = new URL(href, SITE_URL + path);
      const destination = pages.get(url.pathname);
      assert(destination, path + ' links to ' + href);
      if (url.hash) assert(destination.includes('id="' + url.hash.slice(1) + '"'), path + ' links to ' + href);
    }
  }
  assert.equal(descriptions.size, pages.size);
});

test('each skill link filters to at least one indexed project', async () => {
  const cards = tags(await read('projects.html'), 'article').map(a => a['data-search']?.toLowerCase()).filter(Boolean);
  assert.equal(cards.length, projects.length);
  const links = tags(await read('index.html') + await read('experience.html'), 'a');
  const skills = links.filter(a => a.href?.startsWith('/projects?q=')).map(a => new URL(a.href, SITE_URL).searchParams.get('q'));
  assert(skills.includes('PHP') && skills.includes('Laravel') && skills.includes('Vue 3'));
  for (const name of skills) {
    const words = name.toLowerCase().split(/s+/);
    assert(cards.some(card => words.every(word => card.includes(word))), name);
  }
});

test('Search Console verification file keeps its exact public filename and contents', async () => {
  const filename = 'google2edc9d3a34204773.html';
  assert.equal((await read(filename)).trim(), 'google-site-verification: ' + filename);
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.cleanUrls, false);
});
