import { readFile, writeFile } from 'node:fs/promises';
import { SITE_NAME, SITE_URL, personSchema, escapeHtml } from './seo.mjs';
import { experienceContent } from './career.mjs';
import { technologyEvidence } from './technology.mjs';

const text = html => html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/<[^>]+>/g, ' ').replace(/&#(x[0-9a-f]+|\d+);/gi, (_, value) => String.fromCodePoint(value[0].toLowerCase() === 'x' ? parseInt(value.slice(1), 16) : Number(value)))
  .replace(/&(amp|lt|gt|quot|apos|nbsp|ndash|mdash|rsquo|lsquo|rdquo|ldquo);/g, (_, entity) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: ',', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' }[entity]))
  .replace(/\s+/g, ' ').trim();

// Parse balanced elements in our controlled templates, without adding build dependencies.
function elements(html, tag, select) {
  const found = [];
  for (const match of html.matchAll(new RegExp('<' + tag + '\\b[^>]*>', 'g'))) {
    if (!select(match[0])) continue;
    const tokens = new RegExp('<\\/?' + tag + '\\b[^>]*>', 'g');
    tokens.lastIndex = match.index + match[0].length;
    let depth = 1, token;
    while (depth && (token = tokens.exec(html))) depth += token[0].startsWith('</') ? -1 : 1;
    if (depth) throw Error('Unclosed knowledge element: ' + tag);
    found.push({ opening: match[0], html: html.slice(match.index, tokens.lastIndex) });
  }
  return found;
}
const idOf = opening => opening.match(/\bid="([^"]+)"/)?.[1];
const heading = html => text(html.match(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/)?.[1] || 'Portfolio');

export async function generateByteKnowledge(root) {
  const read = file => readFile(new URL(file, root), 'utf8');
  const [home, template, rawProjects, catalog] = await Promise.all(['index.html', 'experience.html', 'assets/data/projects.json', 'projects.html'].map(read));
  const experience = experienceContent(template, escapeHtml);
  const projects = JSON.parse(rawProjects);
  const person = personSchema(projects);
  const sections = [];
  const add = (id, title, url, content, kind) => {
    if (!content.trim()) throw Error('Empty knowledge section: ' + id);
    sections.push({ id, title, url, kind, content });
  };
  // Keep identity separate from the detailed roles/projects retrieved below.
  // Sending the entire About page on every turn wastes the provider token budget.
  const introduction = [...home.matchAll(/<p class="hero-description">([\s\S]*?)<\/p>/g)].map(match => text(match[1])).join(' ');
  add('identity', 'About ' + SITE_NAME, '/about', person.description + ' ' + introduction + ' Also known as: ' + person.alternateName.join(', ') + '. Public contact: ' + person.email + '. ' + person.sameAs.join(' ') + '. Portfolio: ' + SITE_URL + '.', 'identity');
  const [access] = elements(catalog, 'p', opening => idOf(opening) === 'project-access');
  add('project-access', 'GitHub and project case studies', '/projects', text(access.html), 'access');
  add('skills', 'Project-backed technical skills and programming languages', '/#stack',
    'Project records document these technologies. A listed dependency or configured alternative is not proof of production use or expert proficiency. ' +
    technologyEvidence(projects).map(item => item.name + ': ' + item.projects.map(p => p.title).join(', ') + '.').join(' ') +
    ' This portfolio uses static HTML, custom CSS, vanilla JavaScript, a Node build and a Vercel-hosted Byte API. Byte retrieves public project records and uses Groq for generated answers. SQL supports the relational database projects.', 'skills');
  for (const row of elements(experience, 'div', opening => /class="timeline-row\b/.test(opening))) {
    const id = idOf(row.opening);
    add(id, heading(row.html), '/experience#' + id, text(row.html), 'experience');
  }
  for (const row of elements(experience, 'article', opening => /class="leadership-group\b/.test(opening))) {
    const id = idOf(row.opening);
    add(id, heading(row.html), '/experience#' + id, text(row.html), 'leadership');
  }
  for (const id of ['achievements', 'education', 'public-service']) {
    for (const section of elements(experience, 'section', opening => idOf(opening) === id)) add(id, heading(section.html), '/experience#' + id, text(section.html), id);
  }
  for (const row of elements(experience, 'article', opening => /class="certificate-card\b/.test(opening))) {
    const id = idOf(row.opening);
    add(id, heading(row.html), '/experience#' + id, text(row.html), 'certificate');
  }
  for (const project of projects) {
    const { gallery, organizationLogos, ...facts } = project;
    add(project.id, project.title, '/projects/' + project.id, JSON.stringify({ ...facts, galleryEvidence: gallery?.map(({ title, credit, date, alt }) => ({ title, credit, date, alt })) }), 'project');
  }
  if (sections.filter(s => s.kind === 'project').length !== projects.length || sections.filter(s => s.kind === 'certificate').length < 14 || !sections.some(s => s.id === 'skills')) throw Error('Incomplete portfolio knowledge extraction');
  add('project-overview', 'All ' + projects.length + ' software, AI and IoT projects', '/projects', projects.map(p => p.title + ': ' + p.summary + ' Stack: ' + p.stack.join(', ') + '. Documented deployment: ' + (p.deployment?.summary || 'See case study') + '. Case study: /projects/' + p.id).join('\n'), 'overview');
  const data = { name: SITE_NAME, sections };
  await writeFile(new URL('lib/byte-knowledge.mjs', root), '// Generated from public portfolio sources by scripts/build.mjs. Edit source pages and rebuild.\nexport const portfolioKnowledge = ' + JSON.stringify(data, null, 2) + ';\n');
  console.log('Synced Byte with ' + sections.length + ' portfolio knowledge sections.');
  return data;
}
