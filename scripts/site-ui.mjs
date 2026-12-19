import { projectPreview } from './project-preview.mjs';
import { escapeHtml as esc, SITE_NAME } from './seo.mjs';

const mail = 'mailto:abonita.jancee@gmail.com';
const linkedin = 'https://www.linkedin.com/in/janceeabonita';
const links = [['/', 'Home'], ['/projects', 'Work'], ['/experience', 'Experience'], ['/about', 'About']];
const navLinks = route => links.map(([url, name]) => '<a href="'+url+'"'+(route===url?' aria-current="page"':route.startsWith(url+'/')?' aria-current="location"':'')+'>'+name+'</a>').join('');
const screen = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>';
const monogram = '<span class="brand-symbol" aria-hidden="true">jk<span>.</span></span>';
const motion = '<button class="icon-button motion-toggle" type="button" aria-label="Pause animations"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M9 6v12m6-12v12"/><path class="play" d="M8 5l11 7-11 7Z"/></svg></button>';
const header = route => '<header class="site-header"><div class="container header-inner"><a class="brand" href="/" aria-label="jk. Jancee Kenn Abonita, home">'+monogram+'<span class="brand-name">Jancee Kenn</span></a><nav class="desktop-nav" aria-label="Main navigation">'+navLinks(route)+'</nav><div class="header-actions">'+motion+'<button class="icon-button theme-toggle" type="button" aria-label="Color theme: Auto. Switch to light mode">'+screen+'<span class="theme-mode-label">Auto</span></button><a class="hire-link" href="/#contact">Contact <span aria-hidden="true">↗</span></a><button type="button" class="menu-toggle icon-button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-nav"><span></span><span></span></button></div></div><nav id="mobile-nav" class="mobile-nav container" aria-label="Mobile navigation" hidden>'+navLinks(route)+'</nav></header>';
const contact = '<section class="career-contact" id="contact"><div class="container"><div><p class="contact-label">OPEN TO SOFTWARE DEVELOPMENT ROLES</p><h2>Let’s work together<span>.</span></h2><p>I’m based in Metro Manila and open to junior full-stack and applied AI roles.</p></div><div class="contact-options"><a class="action primary" href="'+mail+'">Email Jancee <span aria-hidden="true">↗</span></a><a class="contact-email" href="'+mail+'">abonita.jancee@gmail.com</a><a href="'+linkedin+'" rel="me noopener noreferrer" target="_blank">LinkedIn ↗</a></div></div></section>';
const footer = '<footer class="portfolio-footer"><div class="container"><p>© <span class="current-year">2026</span> '+SITE_NAME+'</p><nav aria-label="Portfolio footer">'+navLinks('')+'<a href="/#contact">Contact</a></nav><div><button data-ask type="button" hidden>Ask Byte</button><a href="#main">Back to top ↑</a></div></div></footer>';

export const featured = ['pesolens', 'dejavote', 'ecoprint', 'prodaxsys'];
const copy = {
  pesolens: ['Public finance', 'Built a source-linked Philippine finance dashboard with budget comparisons, economic indicators, wage tools for 18 regions and take-home pay estimates.', ['Laravel', 'Python', 'PostgreSQL']],
  dejavote: ['Campus elections', 'Built eligibility checks, ballots and turnout reporting for a platform serving a campus community of 15,000 students.', ['Laravel', 'PHP', 'Firebase']],
  ecoprint: ['Computer vision & IoT', 'Helped build a Raspberry Pi recycling machine that recognizes bottles and credits students for campus printing.', ['Python', 'YOLOv8', 'Raspberry Pi']],
  prodaxsys: ['Campus services platform', 'Co-developed CSPC’s store and vehicle-pass platform, with online ordering, QR pickup, size-level inventory, document review and pass verification.', ['PHP', 'CodeIgniter 4', 'MySQL']],
  gramatecha: ['Learning platform', 'Developed a Filipino learning platform with reading materials, video lessons and quizzes for Grade 9 students.'],
  masroplan: ['Clinical scheduling', 'Built tools for clinical rotations, instructor assignments, attendance and conflict checks.'],
  'buyo-leaf': ['Computer vision & IoT', 'Built a vision system that grades betel leaves and sends sorting commands to a rotating bin.'],
  'sk-management': ['Local government', 'Built tools for youth records, program budgets, inventory and document review.'],
  'ssc-website': ['Student government', 'Official CSPC SSC website with officer information, searchable documents and PDF reports.'],
  'mtk-toolkit': ['Open source contribution', 'A community project with Python launchers and a desktop interface built on the work of the MTKClient authors.']
};
function card(p, index, catalog) {
  const [type, description, stack = p.stack.slice(0, 3)] = copy[p.id];
  const client = p.client || p.organization || p.attribution || 'Independent project';
  const attrs = catalog ? ' id="'+p.id+'" data-category="'+esc(p.category)+'" data-search="'+esc([p.title,p.subtitle,p.organization,p.client,p.role,...p.stack,...(p.languages||[]),description].join(' '))+'"' : '';
  return '<article class="project-card work-card"'+attrs+'>'+projectPreview(p,esc)+'<div class="work-body"><p class="work-kicker"><span>'+esc(type)+'</span><span aria-hidden="true">'+String(index+1).padStart(2,'0')+'</span></p><h3><a href="/projects/'+p.id+'" aria-label="'+esc(p.cardTitle||p.title)+' case study">'+esc(p.cardTitle||p.title)+'<span aria-hidden="true">↗</span></a></h3><p>'+esc(description)+'</p><p class="work-client"><span>Client</span>'+esc(client)+'</p><ul class="work-tags" aria-label="Technologies">'+stack.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div></article>';
}

export function siteUi(html, route, projects) {
  const showWork = route === '/' || route === '/projects' || route.startsWith('/projects/');
  html = html.replace('<!-- site-header -->', header(route))
    .replace('<!-- site-footer -->', footer)
    .replace('<!-- contact -->', contact)
    .replace('</head>', '<link rel="stylesheet" href="/assets/css/robot-pet.css">\n<link rel="stylesheet" href="/assets/css/site-ui.css">\n<link rel="stylesheet" href="/assets/css/site-motion.css">\n' + (showWork ? '<link rel="stylesheet" href="/assets/css/project-preview.css">\n' : '') + '</head>')
    .replace('</body>', '<script src="/assets/js/site-nav.js" defer></script>\n<script src="/assets/js/ask-byte.js" defer></script>\n<script src="/assets/js/byte-chat.js" defer></script>\n<script src="/assets/js/robot-pet.js" defer></script>\n</body>');
  if (route === '/') {
    html = html.replace('<!-- featured-projects -->', featured.map((id,i)=>card(projects.find(p=>p.id===id),i,false)).join('\n'));
  }
  if (route === '/projects') html = html.replace('<!-- catalog -->', projects.map((p,i)=>card(p,i,true)).join('\n'));
  return html;
}
