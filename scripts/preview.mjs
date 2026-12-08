// Serve the built artifact with clean URLs, compression and production-style cache headers.
// Usage: node scripts/preview.mjs [port]. The server binds only to this computer.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.argv[2] || 4188);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };
const cache = new Map();
http.createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }); return response.end(); }
  try {
    let pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname === '/') pathname = '/index.html';
    if (!path.extname(pathname)) pathname += '.html';
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root)) throw new Error('Outside build');
    let info;
    try { info = await stat(file); } catch { response.statusCode = 404; info = await stat(path.join(root, '404.html')); }
    const target = response.statusCode === 404 ? path.join(root, '404.html') : file;
    const accepts = request.headers['accept-encoding'] || '';
    const compressible = /\.(?:html|css|js|json|svg|txt|xml)$/.test(target);
    const encoding = compressible ? /\bbr\b/.test(accepts) ? 'br' : /\bgzip\b/.test(accepts) ? 'gzip' : '' : '';
    const key = target + ':' + info.mtimeMs + ':' + encoding;
    if (!cache.has(key)) {
      const bytes = await readFile(target);
      cache.set(key, encoding === 'br' ? brotliCompressSync(bytes) : encoding === 'gzip' ? gzipSync(bytes) : bytes);
    }
    const bytes = cache.get(key);
    response.setHeader('Content-Type', types[path.extname(target)] || 'application/octet-stream');
    response.setHeader('Cache-Control', /\/assets\/(?:fonts\/|.*\.[a-f0-9]{12}\.)/.test(pathname) ? 'public, max-age=31536000, immutable' : pathname.startsWith('/assets/') ? 'public, max-age=86400' : 'public, max-age=0, must-revalidate');
    response.setHeader('Vary', 'Accept-Encoding');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Length', bytes.length);
    if (encoding) response.setHeader('Content-Encoding', encoding);
    response.end(request.method === 'HEAD' ? undefined : bytes);
  } catch { response.writeHead(404); response.end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log('Production preview: http://127.0.0.1:' + port));
