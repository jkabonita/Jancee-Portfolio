import { projectPreview } from './project-preview.mjs';
import { experienceContent, homePositions } from './career.mjs';
import { escapeHtml as esc, SITE_NAME, PROFILES } from './seo.mjs';
import { coreStack, capabilities, projectSkills, declaredTechnologies } from './technology.mjs';

const mail = 'mailto:abonita.jancee@gmail.com';
const profileLink = ([label, url]) => '<a href="' + esc(url) + '" rel="me noopener noreferrer" target="_blank">' + esc(label) + ' ↗</a>';
const links = [['/', 'Home'], ['/projects', 'Work'], ['/experience', 'Experience'], ['/about', 'About']];
const navLinks = route => links.map(([url, name]) => '<a href="'+url+'"'+(route===url?' aria-current="page"':route.startsWith(url+'/')?' aria-current="location"':'')+'>'+name+'</a>').join('');
const screen = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>';
const monogram = '<span class="brand-symbol" aria-hidden="true">jk<span>.</span></span>';
const motion = '<button class="icon-button motion-toggle" type="button" aria-label="Pause animations"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M9 6v12m6-12v12"/><path class="play" d="M8 5l11 7-11 7Z"/></svg></button>';
const header = route => '<header class="site-header"><div class="container header-inner"><a class="brand" href="/" aria-label="jk. Jancee Kenn Abonita, home">'+monogram+'<span class="brand-name">Jancee Kenn</span></a><nav class="desktop-nav" aria-label="Main navigation">'+navLinks(route)+'</nav><div class="header-actions">'+motion+'<button class="icon-button theme-toggle" type="button" aria-label="Color theme: Auto. Switch to light mode">'+screen+'<span class="theme-mode-label">Auto</span></button><a class="hire-link" href="/#contact">Contact <span aria-hidden="true">↗</span></a><button type="button" class="menu-toggle icon-button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-nav"><span></span><span></span></button></div></div><nav id="mobile-nav" class="mobile-nav container" aria-label="Mobile navigation" hidden>'+navLinks(route)+'</nav></header>';
const profileNav = '<nav class="social-profiles" aria-label="Social profiles">'+PROFILES.map(profileLink).join('')+'</nav>';
const contact = '<section class="career-contact" id="contact"><div class="container"><div><p class="contact-label">OPEN TO WORK</p><h2>Let’s work together<span>.</span></h2><p>I’m based in Metro Manila and open to junior full-stack engineering roles.</p></div><div class="contact-options"><a class="action primary" href="'+mail+'">Email Jancee <span aria-hidden="true">↗</span></a><a class="contact-email" href="'+mail+'">abonita.jancee@gmail.com</a>'+profileNav+'</div></div></section>';
const footer = '<footer class="portfolio-footer"><div class="container"><p>© <span class="current-year">2026</span> '+SITE_NAME+'</p><nav aria-label="Portfolio footer">'+navLinks('')+'<a href="/experience#achievements">Achievements</a><a href="/#contact">Contact</a></nav><div><button data-ask type="button" hidden>Ask Byte</button><a href="#main">Back to top ↑</a></div></div></footer>';

export const featured = ['dejavote', 'pesolens', 'prodaxsys', 'gramatecha'];
const topics = {
  pesolens: 'Public finance', dejavote: 'Campus elections', prodaxsys: 'Campus services',
  gramatecha: 'Education', ecoprint: 'Recycling and printing', masroplan: 'Clinical scheduling',
  'buyo-leaf': 'Computer vision', 'sk-management': 'Local government',
  'ssc-website': 'Student government', 'mtk-toolkit': 'Open source'
};
function card(p, index, catalog) {
  const type = topics[p.id];
  const description = p.summary;
  const stack = p.core.slice(0, 3);
  const client = p.client || p.organization || p.attribution || 'Independent project';
  const attrs = catalog ? ' id="'+p.id+'" data-category="'+esc(p.category)+'" data-search="'+esc([p.title,p.subtitle,p.organization,p.client,p.role,...declaredTechnologies(p),...p.core,type,description].join(' '))+'"' : '';
  return '<article class="project-card work-card"'+attrs+'>'+projectPreview(p,esc)+'<div class="work-body"><p class="work-kicker"><span>'+esc(type)+'</span><span aria-hidden="true">'+String(index+1).padStart(2,'0')+'</span></p><h3><a href="/projects/'+p.id+'" aria-label="'+esc(p.cardTitle||p.title)+' case study">'+esc(p.cardTitle||p.title)+'<span aria-hidden="true">↗</span></a></h3><p>'+esc(description)+'</p><p class="work-client"><span>For</span>'+esc(client)+'</p><p class="work-role">'+esc(p.role || 'Developer')+'</p><ul class="work-tags" aria-label="Technologies">'+stack.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><span class="work-read">Explore case study <span aria-hidden="true">↗</span></span></div></article>';
}

export function siteUi(html, route, projects) {
  const showWork = route === '/' || route === '/projects' || route.startsWith('/projects/');
  html = html.replace('<!-- site-header -->', header(route))
    .replace('<!-- site-footer -->', footer)
    .replace('<!-- contact -->', contact)
    .replace('<!-- social-profiles -->', profileNav)
    .replace('</head>', '<link rel="stylesheet" href="/assets/css/robot-pet.css">\n<link rel="stylesheet" href="/assets/css/site-ui.css">\n<link rel="stylesheet" href="/assets/css/site-motion.css">\n' + (showWork ? '<link rel="stylesheet" href="/assets/css/project-preview.css">\n' : '') + '</head>')
    .replace('</body>', '<script src="/assets/js/site-nav.js" defer></script>\n<script src="/assets/js/ask-byte.js" defer></script>\n<script src="/assets/js/byte-chat.js" defer></script>\n<script src="/assets/js/robot-pet.js" defer></script>\n</body>');
  if (route === '/') {
    html = html.replace('<!-- featured-projects -->', featured.map((id,i)=>card(projects.find(p=>p.id===id),i,false)).join('\n'));
    html = html.replace('<!-- core-stack -->', coreStack(projects, esc))
      .replace('<!-- positions -->', homePositions(esc))
      .replace('<!-- professional-links -->', PROFILES.slice(0, 2).map(profileLink).join(''))
      .replace('<!-- capabilities -->', capabilities(projects, esc));
  }
  if (route === '/experience') html = experienceContent(html, esc).replace('<!-- project-backed-skills -->', projectSkills(projects, esc));
  if (route === '/projects') html = html.replace('<!-- catalog -->', projects.map((p,i)=>card(p,i,true)).join('\n'));
  return html;
}
