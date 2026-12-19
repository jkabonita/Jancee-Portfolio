import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Token-aware whitespace reduction preserves strings, calc spacing, and escaped content.
function compactCss(source) {
  const result = [];
  let quote = '', pending = false, previous = '';
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      result.push(char);
      if (char === '\\') result.push(source[++index] || '');
      else if (char === quote) quote = '';
      previous = char;
      continue;
    }
    if (char === '/' && source[index + 1] === '*') {
      const end = source.indexOf('*/', index + 2);
      index = end === -1 ? source.length : end + 1;
      pending = true;
      continue;
    }
    if (/\s/.test(char)) { pending = true; continue; }
    if (pending && result.length && !/[{};,]/.test(char) && !/[{};,]/.test(previous)) result.push(' ');
    pending = false;
    if (char === '"' || char === "'") quote = char;
    result.push(char);
    previous = char;
  }
  return result.join('').trim();
}

// Combine styles in their original cascade order. No runtime bundler or packages required.
export async function bundleStyles(html, output) {
  const head = html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0];
  if (!head) return html;
  const noscript = [];
  let result = head.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, block => {
    noscript.push(block);
    return '<!-- preserved-noscript-' + (noscript.length - 1) + ' -->';
  });
  const rules = [];
  let inserted = false;
  const matches = [...result.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|<link\b[^>]*>/gi)];
  for (const match of matches) {
    let css;
    if (match[1] !== undefined) css = match[1];
    else {
      const attributes = Object.fromEntries([...match[0].matchAll(/([\w-]+)=["']([^"']*)["']/g)].map(([, name, value]) => [name, value]));
      const href = attributes.href?.split('?')[0].replace(/^\//, '');
      if (attributes.rel !== 'stylesheet' || !href?.startsWith('assets/') || !href.endsWith('.css')) continue;
      css = await readFile(path.join(output, href), 'utf8');
      // Bundles live in assets/css, but absolute references also work for nested case studies.
      css = css.replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g, (whole, quote, url) => {
        if (/^(?:\/|#|data:|https?:)/.test(url)) return whole;
        return 'url("/' + path.posix.normalize(path.posix.join(path.posix.dirname(href), url)) + '")';
      });
      if (attributes.media) css = '@media ' + attributes.media + '{\n' + css + '\n}';
    }
    rules.push(css);
    result = result.replace(match[0], inserted ? '' : '<!-- page-styles -->');
    inserted = true;
  }
  if (!rules.length) return html;
  const css = compactCss(rules.join('\n'));
  const hash = createHash('sha256').update(css).digest('hex').slice(0, 12);
  const file = 'assets/css/page.' + hash + '.css';
  await mkdir(path.join(output, 'assets/css'), { recursive: true });
  await writeFile(path.join(output, file), css);
  // Chrome needs the opt-in before the first paint, even on a cold stylesheet request.
  const transitions = '<style>@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}}</style>';
  result = result.replace('<!-- page-styles -->', transitions + '<link rel="stylesheet" href="/' + file + '">');
  result = result.replace(/<!-- preserved-noscript-(\d+) -->/g, (_, index) => noscript[Number(index)]);
  // Resolve the theme before paint without another render-blocking network request.
  const theme = result.match(/<script\b[^>]*src="(\/?assets\/js\/theme\.[a-f0-9]+\.js)"[^>]*><\/script>/);
  if (theme) {
    const source = await readFile(path.join(output, theme[1].replace(/^\//, '')), 'utf8');
    result = result.replace(theme[0], '<script>' + source.replace(/<\/script/gi, '<\\/script') + '</script>');
  }
  return html.replace(head, result);
}
