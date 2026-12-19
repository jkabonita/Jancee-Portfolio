import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const asset = file => readFile(new URL('../dist/' + file, import.meta.url));
const page = async file => (await asset(file)).toString();
const projects = JSON.parse(await readFile(new URL('../assets/data/projects.json', import.meta.url), 'utf8'));

test('the monochrome interface preserves the colors of photos, logos, project art and Byte', async () => {
  const bundles = new Set();
  for (const name of ['index', 'about', 'projects', 'experience', '404', ...projects.map(p => 'projects/' + p.id)]) {
    const html = await page(name + '.html');
    const [bundle] = html.match(/assets\/css\/page\.[a-f0-9]+\.css/) || [];
    assert(bundle, name);
    bundles.add(bundle);
  }
  for (const bundle of bundles) {
    const css = await page(bundle);
    for (const [, selector, declarations] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/\bimg\b|\.portrait-crop|\.preview-art|\.byte-figure|\.work-image/.test(selector)) {
        assert.doesNotMatch(declarations, /grayscale\(|saturate\(0%?\)/i, selector);
      }
    }
  }
});

test('every project has its own poster and motion strip on the catalog and case study', async () => {
  const catalog = await page('projects.html');
  const home = await page('index.html');
  assert.equal((catalog.match(/class="preview-model"/g) || []).length, projects.length);
  for (const {id, gallery} of projects) {
    const detail = await page('projects/' + id + '.html');
    for (const type of ['still', 'motion']) {
      const path = 'assets/art/' + id + '-' + type + '.webp';
      const bytes = await asset(path);
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      assert(bytes.length > 1000);
      for (const html of [catalog,detail, ...(home.includes('work-image--' + id + '"') ? [home] : [])]) {
        assert(html.includes('url(/' + path + ')'), path);
      }
    }
    assert(detail.includes('class="case-cover work-image work-image--' + id));
    if (gallery?.length) {
      const index = id === 'prodaxsys' ? 2 : 0;
      assert(detail.includes('href="/' + gallery[index].src + '" data-case-photo="' + index + '"'));
    } else assert(detail.includes('artwork-only'));
  }
});

test('Byte and the shared pause control are available across the portfolio', async () => {
  const pages = ['index', 'about', 'projects', 'experience', '404', ...projects.map(({id}) => 'projects/' + id)];
  for (const name of pages) {
    const html = await page(name + '.html');
    const [script] = html.match(/assets[/]js[/]robot-pet[.][a-f0-9]{12}[.]js/g) || [];
    assert(script, name);
    assert(html.includes('class="icon-button motion-toggle"'));
    assert(html.indexOf('/ask-byte.') < html.indexOf(script));
    const js = await page(script);
    for (const type of ['still','moves']) {
      const image = 'assets/art/byte-' + type + '.webp';
      assert(js.includes(image));
      assert((await asset(image)).length > 1000);
    }
  }
});
