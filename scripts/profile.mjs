import { SITE_NAME, PROFILE_DESCRIPTION, escapeHtml as esc, metadata, ROLE, profileSchema } from './seo.mjs';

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
      <figure class="profile-portrait profile-portrait--cutout"><img src="/assets/portraits/jancee-developer-cutout.webp" alt="Jancee Kenn Escuro Abonita, DEJAVOTE lead developer" width="420" height="800" decoding="async"><figcaption>Jancee Kenn Escuro Abonita · DEJAVOTE Lead Developer</figcaption></figure>
    </header>
    <section class="dialog-section profile-featured-project" aria-labelledby="profile-dejavote-title"><div class="profile-featured-project-copy"><p class="dialog-eyebrow">LIVE PROJECT / CAMPUS ELECTIONS</p><h2 id="profile-dejavote-title">DEJAVOTE is live.</h2><p>${esc(dejavote.summary)} The public demo shows the election portal. Voter actions may require institutional access.</p><p class="profile-featured-meta"><strong>Organizing committee</strong> Camarines Sur Polytechnic Colleges · CSPC - Student Affairs and Services · CSPC - Supreme Student Council<br><strong>Partnership</strong> JPCS CSPC Chapter</p><div class="profile-actions"><a class="button button-dark" href="${esc(dejavote.liveUrl)}" target="_blank" rel="noopener noreferrer">Open live DEJAVOTE ↗</a><a class="button button-text" href="/projects/dejavote">Read case study ↗</a></div></div><a class="profile-featured-mark" href="${esc(dejavote.liveUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open the live DEJAVOTE deployment"><span class="profile-featured-logos">${dejavote.organizationLogos.map(logo => `<img src="/${logo.src}" alt="${esc(logo.alt)}" width="58" height="58" loading="lazy" decoding="async">`).join('')}</span><img src="/${dejavote.partnershipLogo.src}" alt="${esc(dejavote.partnershipLogo.alt)}" width="94" height="94"><span>DEJAVOTE · LIVE ON WASMER</span></a></section>
    <section class="dialog-section" aria-labelledby="profile-facts-title"><h2 id="profile-facts-title">Profile at a glance</h2>
      <dl class="profile-facts">
        <div><dt>Name</dt><dd>Jancee Kenn Escuro Abonita</dd></div>
        <div><dt>Based in</dt><dd>Pasay City, Metro Manila, Philippines</dd></div>
        <div><dt>Education</dt><dd>BS Information Technology · Camarines Sur Polytechnic Colleges · Class of 2026</dd></div>
        <div><dt>Academic recognition</dt><dd>Dean’s Lister</dd></div>
        <div><dt>Backend and data</dt><dd>PHP, Laravel, CodeIgniter, MySQL and PostgreSQL</dd></div>
        <div><dt>Frontend</dt><dd>JavaScript, Vue 3, TypeScript and Blade</dd></div>
        <div><dt>Testing and release</dt><dd>PHPUnit, pytest, Playwright, Docker and GitHub Actions</dd></div>
      </dl>
    </section>
    <section class="dialog-section" aria-labelledby="profile-experience-title"><h2 id="profile-experience-title">Software development experience</h2>
      <h3>Software Engineer Intern · Wizzard Technologies Inc.</h3>
      <p><time datetime="2026-03">March 2026</time>–<time datetime="2026-04">April 2026</time> · Pasig City. Contributed to administrative modules for Marikina Polytechnic College’s Learning Management System and College Information System, database query improvements, API integration testing and deployments.</p>
      <p><a href="/experience#software-engineer-intern">View internship work and completion certificate ↗</a></p>
      <h3>Lead Developer · CSPC Student Affairs and Services</h3>
      <p><time datetime="2024-08">August 2024</time>–<time datetime="2026-07">July 2026</time> · Part-time. Developed and deployed DEJAVOTE, a campus election platform with institutional sign-in, voter eligibility checks, OTP verification, prior participation checks and election reporting.</p>
      <p><a href="/experience#lead-developer-sas">Read the role and supporting project documentation ↗</a></p>
      <h3>Web Application Developer · Central Bicol State University of Agriculture</h3>
      <p><time datetime="2026-07">July 2026</time>–<time datetime="2026-10">October 2026</time> · Pili Campus. Built GRAMATECHA, a Filipino learning platform using Laravel, Vue 3, TypeScript and Inertia.js for reading materials, video lessons and quizzes.</p>
      <p><a href="/projects/gramatecha">Read the GRAMATECHA case study and screenshots ↗</a></p>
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
    description: 'Meet Jancee Kenn Escuro Abonita, a junior full-stack engineer in Pasay City. Explore his PHP and Laravel work, CSPC education, experience and profiles.', schema: profileSchema(projects) });
}
