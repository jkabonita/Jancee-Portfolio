import { SITE_NAME, NAME_ALIASES, PROFILE_DESCRIPTION, escapeHtml as esc, metadata, personSchema, profileSchema } from './seo.mjs';

// Render the public professional profile from already documented portfolio facts.
// Keep the article in the initial HTML, including its evidence and identity links.
export function profilePage(template, projects) {
  const selected = ['dejavote', 'prodaxsys', 'ecoprint', 'buyo-leaf'];
  const dejavote = projects.find(project => project.id === 'dejavote');
  const profileLinks = personSchema().sameAs;
  const labels = ['GitHub · @jkabonita', 'LinkedIn · Jancee Abonita', 'Facebook · @theonlyjancee', 'Instagram · @theonlyjancee', 'TikTok · @theonlyjancee'];
  const article = `<main id="main" class="container case-study-page profile-page"><article>
    <a class="inline-link" href="/">← Portfolio home</a>
    <header class="profile-intro">
      <div><p class="dialog-eyebrow">PROFESSIONAL PROFILE / PHILIPPINES</p>
        <h1>${SITE_NAME}</h1>
        <p class="dialog-subtitle">Junior Software Developer · Full-Stack, Applied AI &amp; IoT</p>
        <p class="case-study-summary">${esc(PROFILE_DESCRIPTION)}</p>
        <div class="profile-actions"><a class="button button-dark" href="mailto:abonita.jancee@gmail.com">Get in touch ↗</a><a class="button button-text" href="/Jancee-Kenn-E-Abonita-Resume.pdf">Read résumé ↗</a></div>
      </div>
      <figure class="profile-portrait profile-portrait--cutout"><img src="/assets/portraits/jancee-developer-cutout.webp" alt="Jancee Kenn Escuro Abonita, DEJAVOTE lead developer" width="420" height="800" decoding="async"><figcaption>Jancee Kenn Escuro Abonita · DEJAVOTE Lead Developer</figcaption></figure>
    </header>
    <section class="dialog-section profile-featured-project" aria-labelledby="profile-dejavote-title"><div class="profile-featured-project-copy"><p class="dialog-eyebrow">LIVE PROJECT / CAMPUS ELECTIONS</p><h2 id="profile-dejavote-title">DEJAVOTE is live.</h2><p>${esc(dejavote.summary)} The public Wasmer deployment is available for recruiter review.</p><p class="profile-featured-meta"><strong>Organizing committee</strong> Camarines Sur Polytechnic Colleges · CSPC - Student Affairs and Services · CSPC - Supreme Student Council<br><strong>Partnership</strong> JPCS CSPC Chapter</p><div class="profile-actions"><a class="button button-dark" href="${esc(dejavote.liveUrl)}" target="_blank" rel="noopener noreferrer">Open live DEJAVOTE ↗</a><a class="button button-text" href="/projects/dejavote">Read case study ↗</a></div></div><a class="profile-featured-mark" href="${esc(dejavote.liveUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open the live DEJAVOTE deployment"><span class="profile-featured-logos">${dejavote.organizationLogos.map(logo => `<img src="/${logo.src}" alt="${esc(logo.alt)}" width="58" height="58" loading="lazy" decoding="async">`).join('')}</span><img src="/${dejavote.partnershipLogo.src}" alt="${esc(dejavote.partnershipLogo.alt)}" width="94" height="94" loading="lazy" decoding="async"><span>DEJAVOTE · LIVE ON WASMER</span></a></section>
    <section class="dialog-section" aria-labelledby="profile-facts-title"><h2 id="profile-facts-title">Profile at a glance</h2>
      <dl class="profile-facts">
        <div><dt>Name</dt><dd>Jancee Kenn Escuro Abonita</dd></div>
        <div><dt>Name variations</dt><dd><details class="profile-name-variants"><summary>Show shorter name forms</summary><ul>${NAME_ALIASES.map(name => `<li>${esc(name)}</li>`).join('')}</ul></details></dd></div>
        <div><dt>Based in</dt><dd>Pasay City, Metro Manila, Philippines</dd></div>
        <div><dt>Education</dt><dd>BS Information Technology · Camarines Sur Polytechnic Colleges · Class of 2026</dd></div>
        <div><dt>Academic recognition</dt><dd>Dean’s Lister</dd></div>
        <div><dt>Programming &amp; query languages</dt><dd>PHP, JavaScript, TypeScript, Python, C#, C++ and SQL</dd></div>
        <div><dt>Web technologies &amp; frameworks</dt><dd>HTML, CSS, Laravel, CodeIgniter, Vue 3, Livewire, Inertia.js, Tailwind CSS and Bootstrap</dd></div>
        <div><dt>Applied AI &amp; IoT</dt><dd>PyTorch, YOLOv8, OpenCV and Raspberry Pi</dd></div>
        <div><dt>Databases &amp; development tools</dt><dd>MySQL, SQLite, Git, Docker and Vercel</dd></div>
      </dl>
    </section>
    <section class="dialog-section" aria-labelledby="profile-experience-title"><h2 id="profile-experience-title">Software development experience</h2>
      <h3>Software Engineer Intern · Wizzard Technologies Inc.</h3>
      <p><time datetime="2026-03">March 2026</time>–<time datetime="2026-04">April 2026</time> · Pasig City. Contributed to administrative modules for Marikina Polytechnic College’s Learning Management System and College Information System, database query improvements, API integration testing and deployments.</p>
      <p><a href="/experience#software-engineer-intern">View internship work and completion certificate ↗</a></p>
      <h3>Lead Developer · CSPC Student Affairs and Services</h3>
      <p><time datetime="2024-08">August 2024</time>–<time datetime="2026-07">July 2026</time> · Part-time. Developed and deployed DEJAVOTE, a campus election platform with institutional sign-in, voter eligibility checks, OTP verification, duplicate-vote prevention and election reporting.</p>
      <p><a href="/experience#lead-developer-sas">Read the role and supporting project documentation ↗</a></p>
      <h3>Web Application Developer · Central Bicol State University of Bicol</h3>
      <p><time datetime="2026-07">July 2026</time>–<time datetime="2026-10">October 2026</time> · Pili Campus. Built GRAMATECHA, a Filipino learning platform using Laravel, Vue 3, TypeScript and Inertia.js for reading materials, video lessons and quizzes.</p>
      <p><a href="/projects/gramatecha">Read the GRAMATECHA case study and repository references ↗</a></p>
    </section>
    <section class="dialog-section" aria-labelledby="profile-work-title"><h2 id="profile-work-title">Selected software, AI and IoT projects</h2>
      <div class="profile-projects">${selected.map(id => { const p = projects.find(project => project.id === id); return `<article><h3><a href="/projects/${p.id}">${esc(p.title)}</a></h3>${p.organization ? `<p><strong>Client:</strong> ${esc(p.organization)}</p>` : String()}<p>${esc(p.summary)}</p><p class="profile-project-stack">${p.stack.map(esc).join(" · ")}</p><a class="inline-link" href="/projects/${p.id}">Case study, screenshots &amp; source ↗</a></article>`; }).join("")}</div>
      <p>DEJAVOTE’s documented reach of 15,000 students is project-owner-reported. Case studies distinguish repository-reviewed implementation details from reported operational outcomes and include deployment status.</p>
      <p><a href="/projects">Explore all nine projects ↗</a></p>
    </section>
    <section class="dialog-section" aria-labelledby="profile-focus-title"><h2 id="profile-focus-title">What Jancee works with</h2>
      <h3>Full-stack web development</h3><p>PHP with Laravel and CodeIgniter; JavaScript and TypeScript interfaces with Vue 3, Inertia.js and Livewire; HTML, CSS, Tailwind CSS and Bootstrap for responsive layouts. Projects use REST APIs, authentication, MySQL and SQLite for elections, campus commerce, learning platforms and local government workflows.</p>
      <h3>Applied AI and IoT</h3><p>Python, PyTorch, YOLOv8 and OpenCV for image classification and object detection. EcoPrint connects bottle detection to a Raspberry Pi recycling and printing-credit workflow. Buyo Leaf Classifier connects leaf grading and image processing to sorting hardware.</p>
      <h3>Junior engineering opportunities</h3><p>Jancee is open to junior software engineering, applied AI and machine learning opportunities. <a href="mailto:abonita.jancee@gmail.com">Contact abonita.jancee@gmail.com</a> to discuss a role or project.</p>
    </section>
    <section class="dialog-section" aria-labelledby="profile-community-title"><h2 id="profile-community-title">Leadership and community service</h2>
      <p>The portfolio documents student leadership and multimedia or technical production work with the CSPC Supreme Student Council and JPCS CSPC Chapter, regional technology-community involvement, and service as a Sangguniang Kabataan Treasurer.</p>
      <p>The credentials collection includes municipal recognition for passing the Civil Service Commission’s Career Service Examination, technical learning certificates and community-service training records.</p>
      <p><a href="/experience">Explore experience, leadership and credentials ↗</a> · <a href="/experience#certificate-civil-service-recognition">View Career Service Examination recognition ↗</a></p>
    </section>
    <section class="dialog-section" aria-labelledby="profile-links-title"><h2 id="profile-links-title">Find Jancee online</h2>
      <p>This portfolio and the profiles below belong to Jancee Kenn Escuro Abonita. The developer username is <strong>jkabonita</strong>; personal social profiles use <strong>theonlyjancee</strong>.</p>
      <ul class="profile-identity-links">${profileLinks.map((url, index) => `<li><a href="${esc(url)}" rel="me noopener noreferrer" target="_blank">${labels[index]} ↗</a></li>`).join("")}</ul>
    </section>
  </article></main>`;
  let html = template.replace(/<main\b[^>]*>[\s\S]*?<\/main>/, article)
    .replace(/\saria-current="page"/g, '')
    .replace(/href="\/about">About/g, 'href="/about" aria-current="page">About')
    .replace('data-page="projects"', 'data-page="about"')
    .replace(/(["'(])assets\//g, '$1/assets/');
  html = html.replace('</head>', '<link rel="stylesheet" href="/assets/css/case-study.css">\n<link rel="stylesheet" href="/assets/css/profile.css">\n</head>');
  return metadata(html, { route: '/about', title: `About ${SITE_NAME} — Software Developer in Pasay City`,
    description: 'Meet Jancee Kenn Escuro Abonita: CSPC BSIT Class of 2026, junior software developer in Pasay City. Explore full-stack, applied AI, IoT projects and experience.', schema: profileSchema() });
}
