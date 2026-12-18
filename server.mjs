import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApi, sendJson } from './lib/apiHandler.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PORT = Number(process.env.PORT) || 4174;
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const PUBLIC_ROOT_FILES = new Set([
  'index.html',
  'app.js',
  'studyPlan.js',
  'voiceCoach.js',
  'scheduleVisualizer.js',
  'styles.css',
]);

const PUBLIC_DIR_PREFIXES = ['assets/', 'node_modules/katex/dist/'];

function isPublicStaticPath(relPath) {
  const clean = relPath.replace(/^\/+/, '');
  if (!clean || clean.includes('..')) return false;
  if (clean.split('/').some((seg) => seg.startsWith('.'))) return false;
  if (PUBLIC_ROOT_FILES.has(clean)) return true;
  return PUBLIC_DIR_PREFIXES.some((prefix) => clean.startsWith(prefix));
}

function resolvePublicBaseUrl(req, port) {
  const envUrl = String(process.env.PUBLIC_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  const protoHeader = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const proto = protoHeader || 'http';
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${port}`)
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

const FAVICON_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">` +
  `<rect width="24" height="24" rx="6" fill="#0b0d14"/>` +
  `<path d="M12 3L4.5 13.5H11L9.5 21L19.5 10.5H13L12 3Z" fill="#f59e0b"/>` +
  `<circle cx="18.5" cy="5.5" r="2" fill="#2dd4bf"/></svg>`;

function startServer(port) {
  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://localhost:${port}`);

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');

    if (reqUrl.pathname === '/robots.txt') {
      const base = resolvePublicBaseUrl(req, port);
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      });
      res.end(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${base}/sitemap.xml\n`);
      return;
    }

    if (reqUrl.pathname === '/sitemap.xml') {
      const base = resolvePublicBaseUrl(req, port);
      const today = new Date().toISOString().slice(0, 10);
      res.writeHead(200, {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      });
      res.end(
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `  <url>\n    <loc>${base}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n` +
          `</urlset>\n`,
      );
      return;
    }

    if (reqUrl.pathname === '/favicon.ico') {
      res.writeHead(200, {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=86400',
      });
      res.end(FAVICON_SVG);
      return;
    }

    if (reqUrl.pathname.startsWith('/api/')) {
      const handled = await handleApi(req, res, reqUrl);
      if (handled) return;
      sendJson(res, 404, { error: 'Unknown API route' });
      return;
    }

    let relPath = '/';
    try {
      relPath = decodeURIComponent(reqUrl.pathname);
    } catch {
      res.writeHead(400);
      res.end('Bad request');
      return;
    }
    if (relPath === '/') relPath = '/index.html';

    const cleanPosix = path.posix.normalize(relPath).replace(/^\/+/, '');
    if (!isPublicStaticPath(cleanPosix)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const filePath = path.resolve(__dirname, cleanPosix);
    if (!filePath.startsWith(__dirname)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(err.code === 'ENOENT' ? 404 : 500);
        res.end(err.code === 'ENOENT' ? 'Not found' : 'Internal server error');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const cacheControl =
        cleanPosix.startsWith('assets/') || cleanPosix.startsWith('node_modules/')
          ? 'public, max-age=86400'
          : 'no-cache';
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': cacheControl,
      });
      res.end(data);
    });
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      startServer(port + 1);
    } else {
      console.error(err);
      process.exit(1);
    }
  });

  server.listen(port, HOST, () => {
    console.log(`LectureCanvas Public Studio running at http://localhost:${port}`);
  });
}

startServer(DEFAULT_PORT);
