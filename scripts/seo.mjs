import { projectPreview } from './project-preview.mjs';
// Shared, build-time metadata: crawlers receive complete HTML without JavaScript.
import { caseStudyLayout } from './case-layout.mjs';
import { coreSkills } from './technology.mjs';
import { positions, achievements, academicAward } from './career.mjs';
export const SITE_URL = 'https://jancee.vercel.app';
export const SITE_NAME = 'Jancee Kenn Escuro Abonita';
export const NAME_ALIASES = ['Jancee', 'Jancee Kenn', 'Jancee Kenn Escuro', 'Jancee Kenn Abonita', 'Jancee Kenn E. Abonita', 'jkabonita'];
export const ROLE = 'Junior Full-Stack Engineer';
export const PROFILES = [
  ['GitHub', 'https://github.com/jkabonita'],
  ['LinkedIn', 'https://www.linkedin.com/in/janceeabonita'],
  ['Facebook', 'https://www.facebook.com/theonlyjancee'],
  ['Instagram', 'https://www.instagram.com/theonlyjancee/'],
  ['TikTok', 'https://www.tiktok.com/@theonlyjancee']
];
export const HOME_TITLE = `${SITE_NAME} | ${ROLE}`;
export const HOME_DESCRIPTION = 'Jancee Kenn Escuro Abonita is a junior full-stack engineer in Metro Manila. Explore PHP and Laravel projects for campus elections, public finance and learning.';
export const PROFILE_DESCRIPTION = 'I’m Jancee Kenn Escuro Abonita, a junior full-stack engineer based in Pasay City, Metro Manila. I build PHP and Laravel applications for students, staff and the public. I graduated from Camarines Sur Polytechnic Colleges in 2026 with a BS in Information Technology.';
export const PROFILE_PHOTOS = [
  { id: 'photo-jpcs-uniform', src: '/assets/portraits/jancee-leadership-640.webp', width: 640, height: 780,
    name: 'Jancee Kenn Escuro Abonita in JPCS organizational uniform',
    alt: 'Jancee Kenn Escuro Abonita wearing the red, white and gold JPCS organizational uniform during his Vice-President for Internal Affairs and Committee Director service at Camarines Sur Polytechnic Colleges, 2024 to 2026.',
    caption: 'Jancee Kenn Escuro Abonita in JPCS organizational uniform', detail: 'Vice-President for Internal Affairs and Committee Director for Professional Development Projects, 2024 to 2026.' },
  { id: 'photo-student-uniform', src: '/assets/portraits/jancee-campus-640.webp', width: 640, height: 780,
    name: 'Jancee Kenn Escuro Abonita as a CSPC computing student',
    alt: 'Jancee Kenn Escuro Abonita wearing a maroon JPCS polo and College of Computer Studies lanyard as a Camarines Sur Polytechnic Colleges student and Director for Projects, 2023 to 2024.',
    caption: 'Jancee Kenn Escuro Abonita as a CSPC computing student', detail: 'Director for Projects, JPCS CSPC Chapter, 2023 to 2024.' }
];
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jsonLd = value => JSON.stringify(value).replace(/</g, '\\u003c');
const imageUrl = `${SITE_URL}/assets/og/jancee-portfolio.png?v=jpcs`;
const personId = `${SITE_URL}/#person`;
const websiteId = `${SITE_URL}/#website`;

export function isProduction(env = process.env) {
  // An explicit preview/development environment always wins over the primary URL.
  if (env.VERCEL_ENV) return env.VERCEL_ENV === 'production';
  if (env.VERCEL_TARGET_ENV) return env.VERCEL_TARGET_ENV === 'production';
  return !env.VERCEL; // A local build is a production artifact by default.
}

export function personSchema(projects = []) {
  return { '@type': 'Person', '@id': personId, name: SITE_NAME,
      givenName: 'Jancee Kenn', additionalName: 'Escuro', familyName: 'Abonita',
      alternateName: NAME_ALIASES, jobTitle: ROLE,
      url: SITE_URL, image: `${SITE_URL}/assets/portraits/jancee-developer-cutout.webp`,
      description: PROFILE_DESCRIPTION,
      mainEntityOfPage: { '@id': `${SITE_URL}/about#profile` },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Camarines Sur Polytechnic Colleges' },
      address: { '@type': 'PostalAddress', addressLocality: 'Pasay City', addressRegion: 'Metro Manila', addressCountry: 'PH' },
      email: 'abonita.jancee@gmail.com',
      sameAs: PROFILES.map(([, url]) => url),
      knowsAbout: ['Full-stack web development', 'SQL', ...coreSkills(projects).map(item => item.name)] };
}

function profileImageObjects() {
  return PROFILE_PHOTOS.map(photo => ({ '@type': 'ImageObject', '@id': `${SITE_URL}/about#${photo.id}`,
    name: photo.name, url: SITE_URL + photo.src, contentUrl: SITE_URL + photo.src,
    width: photo.width, height: photo.height, caption: photo.caption, description: photo.detail,
    inLanguage: 'en', creator: { '@id': personId }, about: { '@id': personId },
    creditText: SITE_NAME }));
}

export function websiteSchema() {
  return { '@type': 'WebSite', '@id': websiteId, name: SITE_NAME,
    alternateName: NAME_ALIASES, url: SITE_URL,
    description: HOME_DESCRIPTION, inLanguage: 'en', publisher: { '@id': personId }, about: { '@id': personId },
    potentialAction: { '@type': 'SearchAction', target: SITE_URL + '/projects?q={search_term_string}', 'query-input': 'required name=search_term_string' } };
}

// Keep historical positions separate from the headline and the chapter's awards
// separate from Jancee's own academic honors. Only emit these on career pages.
function careerPerson(projects) {
  return { ...personSchema(projects), award: [academicAward, 'Dean’s Lister'],
    worksFor: positions.map(job => ({ '@type': 'EmployeeRole', roleName: job.title,
      startDate: job.start, endDate: job.end, url: SITE_URL + '/experience#' + job.id,
      worksFor: { '@type': 'Organization', name: job.employer } })) };
}

export function homepageSchema(projects = []) {
  return { '@context': 'https://schema.org', '@graph': [careerPerson(projects), ...profileImageObjects(), websiteSchema(),
    { '@type': 'WebPage', '@id': `${SITE_URL}/#webpage`, url: SITE_URL, name: HOME_TITLE,
      isPartOf: { '@id': websiteId }, mainEntity: { '@id': personId }, about: { '@id': personId }, inLanguage: 'en' }
  ] };
}

export function profileSchema(projects = []) {
  return { '@context': 'https://schema.org', '@graph': [careerPerson(projects), ...profileImageObjects(), websiteSchema(),
    { '@type': 'ProfilePage', '@id': `${SITE_URL}/about#profile`, url: `${SITE_URL}/about`,
      name: `About ${SITE_NAME} | ${ROLE}`, description: PROFILE_DESCRIPTION,
      mainEntity: { '@id': personId }, isPartOf: { '@id': websiteId }, inLanguage: 'en',
      author: { '@id': personId } }
  ] };
}

export function breadcrumbSchema(items) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map(([name, route], index) => ({
    '@type': 'ListItem', position: index + 1, name, item: SITE_URL + route
  })) };
}

// The case study and its catalog entry describe the same software.
function softwareSchema(p) {
  const url = SITE_URL + '/projects/' + p.id;
  return { '@type': 'SoftwareSourceCode', '@id': url + '#project', name: p.title,
    description: p.summary, url, creator: { '@id': personId },
    programmingLanguage: p.languages, codeRepository: p.githubUrl.split('#')[0],
    keywords: p.core, ...(p.liveUrl ? { sameAs: p.liveUrl } : {}),
    ...(p.gallery?.[0] ? { image: SITE_URL + '/' + p.gallery[0].src } : {}) };
}

export function collectionSchema(projects) {
  return { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': SITE_URL + '/projects#webpage',
    url: SITE_URL + '/projects', name: 'Software projects by ' + SITE_NAME, inLanguage: 'en',
    isPartOf: { '@id': websiteId }, about: { '@id': personId }, author: personSchema(projects),
    breadcrumb: breadcrumbSchema([['Home', ''], ['Projects', '/projects']]),
    mainEntity: { '@type': 'ItemList', numberOfItems: projects.length,
      itemListElement: projects.map((project, index) => ({ '@type': 'ListItem', position: index + 1,
        item: softwareSchema(project) })) } };
}

export function experienceSchema(projects = []) {
  return { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': SITE_URL + '/experience#webpage',
    url: SITE_URL + '/experience', name: 'Experience & Achievements | ' + SITE_NAME,
    description: 'Explore Jancee Kenn Escuro Abonita’s work as Lead Technical Programmer at Camarines Sur Polytechnic Colleges, software projects, awards and certificates.',
    inLanguage: 'en', isPartOf: { '@id': websiteId }, about: careerPerson(projects),
    mainEntity: { '@type': 'ItemList', name: 'Selected achievements', url: SITE_URL + '/experience#achievements',
      numberOfItems: achievements.length,
      itemListElement: achievements.map((item, index) => ({ '@type': 'ListItem', position: index + 1,
        name: item.name, description: item.detail, url: SITE_URL + '/experience#' + item.id })) },
    breadcrumb: breadcrumbSchema([['Home', ''], ['Experience', '/experience']]) };
}

export function metadata(html, { route = '', title, description, schema, socialImage } = {}) {
  const canonical = `${SITE_URL}${route}`;
  const production = isProduction();
  const social = socialImage || { src: imageUrl, width: 1200, height: 630, alt: 'Jancee Kenn Escuro Abonita | Junior Full-Stack Engineer in Metro Manila' };
  // Replace existing metadata once so descriptions and social previews cannot drift.
  html = html.replace(/<title>[\s\S]*?<\/title>\s*/gi, '')
    .replace(/<meta\b[^>]*(?:name=["'](?:description|robots|twitter:[^"']+|google-site-verification)["']|property=["']og:[^"']+["'])[^>]*>\s*/gi, '')
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>\s*/gi, '');
  if (schema) html = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  const imageType = social.src.split('?')[0].endsWith('.webp') ? 'image/webp' : social.src.split('?')[0].endsWith('.jpg') || social.src.split('?')[0].endsWith('.jpeg') ? 'image/jpeg' : 'image/png';
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${canonical}">`,
    `<meta name="robots" content="${production ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    '<meta property="og:type" content="' + (route.startsWith('/projects/') ? 'article' : 'website') + '">',
    '<meta property="og:locale" content="en_PH">',
    `<meta property="og:image" content="${escapeHtml(social.src)}">`,
    `<meta property="og:image:type" content="${imageType}">`,
    `<meta property="og:image:width" content="${social.width}">`,
    `<meta property="og:image:height" content="${social.height}">`,
    `<meta property="og:image:alt" content="${escapeHtml(social.alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(social.src)}">`,
    `<meta name="twitter:image:alt" content="${escapeHtml(social.alt)}">`
  ];
  if (process.env.GOOGLE_SITE_VERIFICATION?.trim()) tags.push(`<meta name="google-site-verification" content="${escapeHtml(process.env.GOOGLE_SITE_VERIFICATION.trim())}">`);
  if (schema) tags.push(`<script type="application/ld+json">${jsonLd(schema)}</script>`);
  return html.replace('</head>', `  ${tags.join('\n  ')}\n</head>`);
}

const list = items => `<ul>${(items || []).map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
const section = (title, body) => `<section class="dialog-section"><h2>${escapeHtml(title)}</h2>${body}</section>`;
const local = value => `/${String(value).replace(/^\/+/, '')}`;
const link = (url, label, style = 'button-text') => {
  if (!url || new URL(url).protocol !== 'https:') return '';
  return `<a class="button ${style}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} ↗</a>`;
};

export function projectPage(template, project, projects) {
  const p = project;
  const description = p.seoDescription || (p.summary.length > 160 ? `${p.summary.slice(0, 157).replace(/\s+\S*$/, '')}…` : p.summary);
  const reference = p.academicReference;
  const client = p.client || p.organization || p.attribution || 'Independent project';
  const role = p.role || p.attribution || 'Developer';
  const coreStack = `<div class="case-core-stack" aria-label="Core technology stack"><span>Core stack</span><ul>${p.core.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>`;
  const context = `<dl class="case-context" aria-label="Project context"><div><dt>Built for</dt><dd>${escapeHtml(client)}</dd></div><div><dt>Role</dt><dd>${escapeHtml(role)}</dd></div><div><dt>Result</dt><dd>${escapeHtml(p.impact || 'Applied software delivery')}</dd></div></dl>`;
  const academicReference = !reference ? '' : section('Academic reference',
    `<p>${escapeHtml(reference.authorship)}</p><p>${escapeHtml(reference.citation)}</p><p>${escapeHtml(reference.summary)}</p><p>${escapeHtml(reference.holding)} · Call number: ${escapeHtml(reference.callNumber)} · ${escapeHtml(reference.extent)}</p><p>Source: ${escapeHtml(reference.source)} · Record ${escapeHtml(reference.recordId)} · Reviewed ${escapeHtml(reference.reviewedOn)}</p><div class="project-evidence-links">${reference.links.map(source => link(source.url, source.label)).join('')}</div>`);
  const technologies = `<dl class="project-stack" aria-label="Project technology">${(p.technologyGroups || []).map(group => `<div><dt>${escapeHtml(group.label)}</dt><dd>${group.items.map(escapeHtml).join(' · ')}</dd></div>`).join('')}</dl>`;
  const organization = p.organization ? `<div class="project-identity"><div class="project-identity-logos">${(p.organizationLogos || []).map(logo => `<img src="${local(logo.src)}" alt="${escapeHtml(logo.alt)}" width="46" height="46" loading="lazy" decoding="async">`).join('')}</div><div><strong>${escapeHtml(p.organizationLabel || 'Client')}</strong><span>${escapeHtml(p.organization)}</span></div></div>` : '';
  const partnership = p.partnership ? `<div class="project-identity project-partnership"><div class="project-identity-logos"><img src="${local(p.partnershipLogo.src)}" alt="${escapeHtml(p.partnershipLogo.alt)}" width="46" height="46" loading="lazy" decoding="async"></div><div><strong>Partnership</strong><span>${escapeHtml(p.partnership)}</span></div></div>` : '';
  const developer = p.developer ? `<p class="project-developer"><img src="${local(p.developerPhoto)}" alt="${escapeHtml(p.developer)}" width="72" height="120" loading="lazy" decoding="async"><span><strong>Developer</strong>${escapeHtml(p.developer)}</span></p>` : '';
  const gallery = !p.gallery?.length ? '' : section(p.galleryTitle || 'Project photos',
    `<p>${escapeHtml(p.galleryNote)}</p><div class="project-gallery-grid">${p.gallery.map((photo, index) =>
      `<figure class="project-gallery-item${index === 0 ? ' project-gallery-item--featured' : ''}"><a class="project-gallery-button" href="${local(photo.src)}" data-case-photo="${index}" aria-label="Open ${escapeHtml(photo.title)}"><span class="project-gallery-frame"><img src="${local(photo.thumbnail || photo.src)}" alt="${escapeHtml(photo.alt)}" width="${photo.width}" height="${photo.height}" loading="lazy" decoding="async"></span></a><figcaption><strong>${escapeHtml(photo.title)}</strong><span>${escapeHtml([photo.credit, photo.date].filter(Boolean).join(' · '))}</span></figcaption></figure>`).join('')}</div>`);
  const preview = projectPreview(p, escapeHtml, true);
  const status = p.deployment ? `<aside class="project-status" data-state="${escapeHtml(p.deployment.state)}"><strong>${escapeHtml(p.deployment.label)}</strong><p>${escapeHtml(p.deployment.summary)}</p><small>${escapeHtml(p.deployment.source)} · ${escapeHtml(p.deployment.updatedOn)}</small></aside>` : '';
  const article = `<main id="main" class="container case-study-page" data-case-study="${p.id}"><article>
    <a class="inline-link" href="/projects">← All projects</a>
    <header><div class="case-heading"><p class="dialog-eyebrow">${escapeHtml(p.category)} / ${escapeHtml(p.year)}</p><h1>${escapeHtml(p.title)}</h1><p class="dialog-subtitle">${escapeHtml(p.subtitle)}</p><p class="case-study-summary">${escapeHtml(p.summary)}</p><div class="dialog-links">${p.liveUrl ? link(p.liveUrl, p.liveLabel || 'Open live demo', 'button-dark') : ''}${p.githubUrl ? link(p.githubUrl, 'Source code and README') : ''}</div>${context}${coreStack}<p>Case study by <a href="/about" rel="author">${SITE_NAME}</a></p></div>${preview}</header>
    ${section('The problem', '<p>' + escapeHtml(p.problem) + '</p>')}
    ${section('My contribution', '<p>' + escapeHtml(p.contribution) + '</p>')}
    ${section('Architecture & trade-offs', '<p>' + escapeHtml(p.architecture) + '</p>' +
      '<div class="topology" aria-label="System architecture">' + p.topology.map(item => '<span>' + escapeHtml(item) + '</span>').join('<i aria-hidden="true">→</i>') + '</div>' +
      '<p class="case-tradeoff"><strong>Trade-off</strong> ' + escapeHtml(p.tradeoff) + '</p>')}
    ${section('Results & evidence', list(p.outcomes) + (p.evidence ? `<div class="project-evidence-links">${p.evidence.map(source => link(source.url, source.label)).join('')}</div>` : ''))}${status}
    ${academicReference}
    <details class="tech-breakdown"><summary>Features and implementation notes</summary>
      ${list(p.features)}
      ${(p.detailSections || []).map(detail => '<h3>' + escapeHtml(detail.title.replace(/^\d+ \/ /, '')) + '</h3>' +
        (detail.text ? '<p>' + escapeHtml(detail.text) + '</p>' : '') +
        (detail.ordered ? '<ol>' : '<ul>') + detail.items.map(item => '<li><strong>' + escapeHtml(item.label) + '</strong> ' + escapeHtml(item.text) + '</li>').join('') + (detail.ordered ? '</ol>' : '</ul>')).join('')}
    </details>
    <details class="tech-breakdown"><summary>Full technology stack</summary>${technologies}</details>
    ${organization}${partnership}${developer}${gallery}
    ${p.sourceNote ? `<p class="dialog-source-note">${escapeHtml(p.sourceNote)}</p>` : ''}

    ${section('More projects', `<ul>${projects.filter(other => other.id !== p.id).map(other => `<li><a href="/projects/${other.id}">${escapeHtml(other.title)}</a></li>`).join('')}</ul>`)}
  </article></main>`;
  let html = template.replace(/<main\b[^>]*>[\s\S]*?<\/main>/, caseStudyLayout(article, p, projects, escapeHtml));
  html = html.replace('<link rel="stylesheet" href="assets/css/experience-quality.css">', '<link rel="stylesheet" href="/assets/css/case-study.css">\n<link rel="stylesheet" href="/assets/css/experience-quality.css">');
  html = html.replace('</body>', '<script src="/assets/js/case-navigation.js" defer></script>\n</body>');
  // The template and its styles were written for root pages. Keep nested URLs absolute.
  html = html.replace(/(["'(])assets\//g, '$1/assets/');
  return metadata(html, { route: `/projects/${p.id}`, title: p.seoTitle || `${p.title} | ${SITE_NAME}`, description,
    socialImage: { src: `${SITE_URL}/assets/og/projects/${p.id}.png`, width: 1200, height: 630, alt: `${p.title} | ${p.subtitle}. A project by ${SITE_NAME}.` }, schema: {
    '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${SITE_URL}/projects/${p.id}#webpage`,
    url: `${SITE_URL}/projects/${p.id}`, name: `${p.title} | Case Study`, description, inLanguage: 'en',
    ...(reference ? { citation: { '@type': 'Thesis', '@id': reference.links[0].url,
      name: reference.title, url: reference.links[0].url,
      author: reference.authors.map((name, index) => ({ '@type': 'Person', name, ...(index === 0 ? { '@id': personId } : {}) })),
      datePublished: reference.year, inSupportOf: 'Bachelor of Science in Information Technology',
      identifier: `CSPC Library record ${reference.recordId}; ${reference.callNumber}`,
      sourceOrganization: { '@type': 'CollegeOrUniversity', name: 'Camarines Sur Polytechnic Colleges' } } } : {}),
    isPartOf: { '@id': websiteId }, author: { '@id': personId, '@type': 'Person', name: SITE_NAME, url: SITE_URL },
    about: softwareSchema(p), mainEntity: { '@id': SITE_URL + '/projects/' + p.id + '#project' },
    relatedLink: [SITE_URL + '/about', p.githubUrl, ...(p.liveUrl ? [p.liveUrl] : [])],
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_URL}/projects` },
      { '@type': 'ListItem', position: 3, name: p.title, item: `${SITE_URL}/projects/${p.id}` }
    ] }
  } });
}

export function robots() {
  return `User-agent: *\n${isProduction() ? 'Allow: /' : 'Disallow: /'}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

// Dates describe published content changes in UTC. Fresh checkouts on Vercel
// reset filesystem timestamps, so omit dates for pages without editorial dates.
export function sitemap(projects) {
  const routes = [
    ['', '2026-12-25'], ['/about', '2026-12-25'],
    ['/projects', '2026-12-25'], ['/experience', '2026-12-25'],
    ...projects.map(p => ['/projects/' + p.id, p.contentUpdated])
  ];
  const projectImages = new Map(projects.filter(p => p.gallery?.length).map(p => [`/projects/${p.id}`, p.gallery[0].src]));
  projectImages.set('', 'assets/portraits/jancee-original-character-440.webp?v=jpcs');
  projectImages.set('/about', PROFILE_PHOTOS.map(photo => photo.src.slice(1)));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${routes.map(([route, modified]) => {
    const images = projectImages.get(route) || [];
    const imageList = Array.isArray(images) ? images : [images];
    return `  <url><loc>${SITE_URL}${route}</loc>${modified ? `<lastmod>${escapeHtml(modified)}</lastmod>` : ''}${imageList.map(image => `<image:image><image:loc>${escapeHtml(SITE_URL + '/' + image)}</image:loc></image:image>`).join('')}</url>`;
  }).join('\n')}\n</urlset>\n`;
}
