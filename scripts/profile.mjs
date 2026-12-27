import { positions, period, academicAward } from './career.mjs';
import { SITE_NAME, SITE_URL, PROFILE_DESCRIPTION, PROFILE_PHOTOS, escapeHtml as esc, metadata, ROLE, profileSchema } from './seo.mjs';

// Render the public professional profile from already documented portfolio facts.
// Keep the article in the initial HTML, including its evidence and identity links.
export function profilePage(template, projects) {
  const selected = ['pesolens', 'prodaxsys', 'gramatecha', 'ecoprint'];
  const dejavote = projects.find(project => project.id === 'dejavote');
  const article = `<main id="main" class="container case-study-page profile-page"><article>
    <a class="inline-link" href="/">← Portfolio home</a>
    <header class="profile-intro">
      <div><p class="dialog-eyebrow">PROFESSIONAL PROFILE / PHILIPPINES</p>
        <h1>${SITE_NAME}</h1>
        <p class="dialog-subtitle">${ROLE} · PHP and Laravel</p>
        <p class="case-study-summary">${esc(PROFILE_DESCRIPTION)}</p>
        <div class="profile-actions"><a class="button button-dark" href="mailto:abonita.jancee@gmail.com">Get in touch ↗</a><a class="button button-text" href="/projects">Explore project case studies ↗</a></div>
      </div>
      <figure class="profile-portrait profile-portrait--cutout"><img src="/assets/portraits/jancee-developer-cutout.webp" alt="Jancee Kenn Escuro Abonita, DEJAVOTE Lead Technical Programmer" width="420" height="800" decoding="async"><figcaption>Jancee Kenn Escuro Abonita · DEJAVOTE Lead Technical Programmer</figcaption></figure>
    </header>
    <section class="dialog-section profile-photo-section" id="profile-photos" aria-labelledby="profile-photos-title">
      <h2 id="profile-photos-title">Profile photos</h2>
      <p>These official student-leadership portraits identify Jancee Kenn Escuro Abonita by name, organization and role at Camarines Sur Polytechnic Colleges.</p>
      <div class="profile-photo-grid">
        ${PROFILE_PHOTOS.map(photo => `<figure class="profile-photo" id="${photo.id}"><img src="${photo.src}" alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}" decoding="async"><figcaption><strong>${esc(photo.caption)}</strong><span>${esc(photo.detail)}</span></figcaption></figure>`).join('')}
      </div>
    </section>
    <section class="dialog-section profile-featured-project" aria-labelledby="profile-dejavote-title"><div class="profile-featured-project-copy"><p class="dialog-eyebrow">LIVE PROJECT / CAMPUS ELECTIONS</p><h2 id="profile-dejavote-title">DEJAVOTE is live.</h2><p>${esc(dejavote.summary)} The public demo shows the election portal. Voter actions may require institutional access.</p><p class="profile-featured-meta"><strong>Organizing committee</strong> Camarines Sur Polytechnic Colleges · CSPC - Student Affairs and Services · CSPC - Supreme Student Council<br><strong>Partnership</strong> JPCS CSPC Chapter</p><div class="profile-actions"><a class="button button-dark" href="${esc(dejavote.liveUrl)}" target="_blank" rel="noopener noreferrer">Open live DEJAVOTE ↗</a><a class="button button-text" href="/projects/dejavote">Read case study ↗</a></div></div><a class="profile-featured-mark" href="${esc(dejavote.liveUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open the live DEJAVOTE deployment"><span class="profile-featured-logos">${dejavote.organizationLogos.map(logo => `<img src="/${logo.src}" alt="${esc(logo.alt)}" width="58" height="58" loading="lazy" decoding="async">`).join('')}</span><img src="/${dejavote.partnershipLogo.src}" alt="${esc(dejavote.partnershipLogo.alt)}" width="94" height="94"><span>DEJAVOTE · LIVE ON WASMER</span></a></section>
    <section class="dialog-section" aria-labelledby="profile-facts-title"><h2 id="profile-facts-title">Profile at a glance</h2>
      <dl class="profile-facts">
        <div><dt>Name</dt><dd>Jancee Kenn Escuro Abonita</dd></div>
        <div><dt>Based in</dt><dd>Pasay City, Metro Manila, Philippines</dd></div>
        <div><dt>Education</dt><dd>BS Information Technology · Camarines Sur Polytechnic Colleges · Class of 2026</dd></div>
        <div><dt>Academic recognition</dt><dd>Dean’s Lister · ${academicAward}</dd></div>
        <div><dt>Backend and data</dt><dd>PHP, Laravel, CodeIgniter, MySQL and PostgreSQL</dd></div>
        <div><dt>Frontend</dt><dd>JavaScript, Vue 3, TypeScript and Blade</dd></div>
        <div><dt>Testing and release</dt><dd>PHPUnit, pytest, Playwright, Docker and GitHub Actions</dd></div>
      </dl>
    </section>
    <section class="dialog-section" aria-labelledby="profile-experience-title"><h2 id="profile-experience-title">Software development experience</h2>
      ${positions.map(job => `<article class="profile-position">
        <h3><a href="/experience#${job.id}">${esc(job.title)}</a></h3>
        <p><strong>${esc(job.employer)}</strong> · ${esc(job.unit)}</p>
        <p class="position-meta"><span>${period(job)}</span><span>${job.type}</span></p>
        <p>${esc(job.summary)}</p>
      </article>`).join('')}
      <p><a href="/experience#achievements">View achievements, awards and certificates ↗</a></p>
    </section>
    <section class="dialog-section" aria-labelledby="profile-work-title"><h2 id="profile-work-title">More selected projects</h2>
      <div class="profile-projects">${selected.map(id => { const p = projects.find(project => project.id === id); return `<article><h3><a href="/projects/${p.id}">${esc(p.title)}</a></h3>${p.organization ? `<p><strong>Built for</strong> ${esc(p.organization)}</p>` : String()}<p>${esc(p.summary)}</p><p class="profile-project-stack">${p.core.map(esc).join(" · ")}</p><a class="inline-link" href="/projects/${p.id}">Read case study ↗</a></article>`; }).join("")}</div>
      <p><a href="/projects">Explore all 10 projects ↗</a></p>
    </section>
    <section class="dialog-section" aria-labelledby="profile-focus-title"><h2 id="profile-focus-title">Engineering focus</h2>
      <p>I work across the browser, PHP application and database. In PRODAXSYS, for example, I helped connect the cashier’s pickup screen to a transaction that updates order status and stock together.</p>
      <p>I also write Python for data collection and computer vision. In EcoPrint, a Raspberry Pi recognizes bottles locally and sends credit updates to the campus printing service.</p>
      <p><a href="/experience#stack">See the projects behind each skill ↗</a></p>
    </section>
    <section class="dialog-section" aria-labelledby="profile-community-title"><h2 id="profile-community-title">Leadership and community service</h2>
      <p>I supported technical operations and multimedia for the CSPC Supreme Student Council, helped organize events with JPCS CSPC Chapter and served as a Sangguniang Kabataan Treasurer.</p>
      <p>My experience page includes technical training records and municipal recognition for passing the Civil Service Commission’s Career Service Examination.</p>
      <p><a href="/experience">Explore experience, leadership and credentials ↗</a> · <a href="/experience#certificate-civil-service-recognition">View Career Service Examination recognition ↗</a></p>
    </section>
    <!-- contact -->
  </article></main>`;
  let html = template.replace(/<main\b[^>]*>[\s\S]*?<\/main>/, article)
    .replace(/\saria-current="page"/g, '')
    .replace(/href="\/about">About/g, 'href="/about" aria-current="page">About')
    .replace('data-page="projects"', 'data-page="about"')
    .replace(/(["'(])assets\//g, '$1/assets/');
  html = html.replace('</head>', '<link rel="stylesheet" href="/assets/css/case-study.css">\n<link rel="stylesheet" href="/assets/css/profile.css">\n</head>');
  return metadata(html, { route: '/about', title: `About ${SITE_NAME} | ${ROLE}`,
    description: 'Meet Jancee Kenn Escuro Abonita, a PHP and Laravel developer in Metro Manila. Explore his CSPC student-leadership portraits, work as Lead Technical Programmer, education and awards.',
    socialImage: { src: `${SITE_URL}/assets/portraits/jancee-leadership-640.webp`, width: 640, height: 780, alt: 'Jancee Kenn Escuro Abonita in JPCS organizational uniform' },
    schema: profileSchema(projects) });
}
