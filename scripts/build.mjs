import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOME_TITLE, HOME_DESCRIPTION, SITE_URL, PROFILE_PHOTOS, homepageSchema, collectionSchema, experienceSchema, metadata, projectPage, robots, sitemap } from './seo.mjs';
import { siteUi } from './site-ui.mjs';
import { bundleStyles } from './styles.mjs';
import { profilePage } from './profile.mjs';
import { generateByteKnowledge } from './byte-knowledge.mjs';

// Content-addressed assets let browsers cache code for a year while every
// deployment automatically gives changed files (and their dependents) new URLs.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.resolve(root, 'dist');
if (path.relative(root, output) !== 'dist') throw new Error('Unexpected build directory.');

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async entry => {
    const relative = path.posix.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(relative) : [relative];
  }));
  return files.flat();
}

process.chdir(root);
await generateByteKnowledge(new URL('../', import.meta.url));
const projects = JSON.parse(await readFile(path.join(root, 'assets/data/projects.json'), 'utf8'));
const assetFiles = (await listFiles('assets')).filter(file =>
  !['assets/js/github-stats.js','assets/js/index-interactions.js'].includes(file) &&
  !file.endsWith('/source-manifest.json') && file !== 'assets/tech-stack/sources.json');
const codeAssets = new Set(assetFiles.filter(file => /\.(?:css|js|json)$/.test(file)));
const emitted = new Map();
const processing = new Set();
const references = /((?:\.\.?\/|\/?assets\/)[^\s"'`<>()[\]?#]+\.(?:css|json|js)\b)(?:\?[^\s"'`<>()[\]#]*)?/g;

async function rewriteReferences(text, source) {
  // Check generated pages too, including metadata, inline copy and project data.
  if (/\u2014|&(?:mdash|#0*8212|#x0*2014);|\\u(?:2014|\{2014\})/i.test(text)) {
    throw new Error('Remove the em dash from ' + source + ' before publishing.');
  }
  const matches = [...text.matchAll(references)];
  const replacements = await Promise.all(matches.map(async match => {
    const original = match[1];
    const target = original.startsWith('/assets/') ? original.slice(1)
      : original.startsWith('assets/') ? original
      : path.posix.normalize(path.posix.join(path.posix.dirname(source), original));
    if (!codeAssets.has(target)) return match[0];
    const versioned = await emitAsset(target);
    if (original.startsWith('/')) return `/${versioned}`;
    if (original.startsWith('assets/')) return versioned;
    const relative = path.posix.relative(path.posix.dirname(source), versioned);
    return relative.startsWith('.') ? relative : `./${relative}`;
  }));
  let result = '';
  let offset = 0;
  matches.forEach((match, index) => {
    result += text.slice(offset, match.index) + replacements[index];
    offset = match.index + match[0].length;
  });
  return result + text.slice(offset);
}

async function emitAsset(file) {
  if (emitted.has(file)) return emitted.get(file);
  if (processing.has(file)) throw new Error(`Circular asset dependency: ${file}`);
  processing.add(file);
  const source = await readFile(path.join(root, file), 'utf8');
  const content = await rewriteReferences(source, file);
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const extension = path.posix.extname(file);
  const destination = `${file.slice(0, -extension.length)}.${hash}${extension}`;
  await mkdir(path.dirname(path.join(output, destination)), { recursive: true });
  await writeFile(path.join(output, destination), content);
  processing.delete(file);
  emitted.set(file, destination);
  return destination;
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
// Resolve dependency order sequentially; code assets are few and contain no
// build-time packages or external requests.
for (const file of codeAssets) await emitAsset(file);
for (const file of assetFiles.filter(file => !codeAssets.has(file))) {
  const destination = path.join(output, file);
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(path.join(root, file), destination);
}
const siteIcons = new Set(['favicon.ico', 'favicon-96x96.png', 'apple-touch-icon.png']);
const rootFiles = (await readdir(root, { withFileTypes: true }))
  .filter(entry => entry.isFile() && (entry.name.endsWith('.html') || siteIcons.has(entry.name)));
for (const { name } of rootFiles) {
  if (name.endsWith('.html')) {
    let html = await readFile(path.join(root, name), 'utf8');
    if (['index.html', 'projects.html', 'experience.html', '404.html'].includes(name)) {
      html = siteUi(html, name === 'index.html' ? '/' : '/' + name.slice(0, -5), projects);
    }
    if (name === 'index.html') html = metadata(html, { title: HOME_TITLE, description: HOME_DESCRIPTION, schema: homepageSchema(projects) });
    if (name === 'projects.html') html = metadata(html, { route: '/projects', title: 'PHP & Laravel Projects | Jancee Kenn Escuro Abonita', description: 'See how Jancee Kenn Escuro Abonita built campus voting, public finance and learning tools. Browse 10 case studies with source code, screenshots and demos.', schema: collectionSchema(projects) });
    if (name === 'experience.html') {
      const schema = experienceSchema(projects);
      html = metadata(html, { route: '/experience', title: schema.name, description: schema.description,
        socialImage: { src: SITE_URL + PROFILE_PHOTOS[0].src, width: PROFILE_PHOTOS[0].width, height: PROFILE_PHOTOS[0].height, alt: PROFILE_PHOTOS[0].alt }, schema });
    }
    await writeFile(path.join(output, name), await bundleStyles(await rewriteReferences(html, name), output));
  } else {
    await cp(path.join(root, name), path.join(output, name));
  }
}
const template = await readFile(path.join(root, 'projects.html'), 'utf8');
await writeFile(path.join(output, 'about.html'), await bundleStyles(await rewriteReferences(siteUi(profilePage(template, projects), '/about', projects), 'about.html'), output));
await mkdir(path.join(output, 'projects'), { recursive: true });
for (const project of projects) {
  const source = `projects/${project.id}.html`;
  await writeFile(path.join(output, source), await bundleStyles(await rewriteReferences(siteUi(projectPage(template, project, projects), '/projects/' + project.id, projects), source), output));
}
await writeFile(path.join(output, 'robots.txt'), robots());
await writeFile(path.join(output, 'sitemap.xml'), sitemap(projects));
console.log(`Generated metadata, JSON-LD, ${projects.length} static case studies, robots.txt and sitemap.xml.`);
console.log(`Built ${rootFiles.length} pages/documents and ${assetFiles.length} assets in dist/.`);
console.log(`Fingerprinted ${emitted.size} CSS, JavaScript, and JSON files for immutable caching.`);
