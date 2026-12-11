const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { LOCAL_UPLOAD_DIR } = require('./lib/storage');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;

// Load .env locally if present
const envPath = path.join(PUBLIC_DIR, '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach(line => {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const API_ROUTES = {
  '/api/public/catalog': './api/public/catalog.js',
  '/api/public/products': './api/public/products.js',
  '/api/public/categories': './api/public/categories.js',
  '/api/public/wedding-packages': './api/public/wedding-packages.js',
  '/api/public/settings': './api/public/settings.js',
  '/api/public/gallery': './api/public/gallery.js',
  '/api/admin/login': './api/admin/login.js',
  '/api/admin/logout': './api/admin/logout.js',
  '/api/admin/session': './api/admin/session.js',
  '/api/admin/products': './api/admin/products.js',
  '/api/admin/categories': './api/admin/categories.js',
  '/api/admin/wedding-packages': './api/admin/wedding-packages.js',
  '/api/admin/settings': './api/admin/settings.js',
  '/api/admin/upload': './api/admin/upload.js',
  '/api/admin/backup': './api/admin/backup.js'
};

const BLOCKED_PREFIXES = ['/lib/', '/api/', '/data/', '/.data/', '/scripts/', '/.env', '/package.json'];

const server = http.createServer(async (req, res) => {
  const reqPath = decodeURI(req.url.split('?')[0]);

  // 1. Route API endpoints
  if (API_ROUTES[reqPath]) {
    try {
      const handler = require(API_ROUTES[reqPath]);
      await handler(req, res);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: err.message || 'Internal Server Error' }));
    }
    return;
  }

  // 2. Serve local uploaded images (.data/uploads/...)
  if (reqPath.startsWith('/uploads/')) {
    const rel = reqPath.replace(/^\/uploads\//, '');
    const safeUpload = path.normalize(path.join(LOCAL_UPLOAD_DIR, rel));
    if (!safeUpload.startsWith(LOCAL_UPLOAD_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    return serveFile(safeUpload, res);
  }

  // 3. Block private server directories
  if (BLOCKED_PREFIXES.some(p => reqPath.startsWith(p))) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Access Denied');
  }

  // 4. Clean URL rewrites
  let targetPath = reqPath;
  if (targetPath === '/' || targetPath === '') targetPath = '/index.html';
  else if (targetPath === '/admin' || targetPath === '/admin/') targetPath = '/admin/index.html';
  else if (targetPath.startsWith('/product/')) targetPath = '/product.html';

  let safePath = path.normalize(path.join(PUBLIC_DIR, targetPath));
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Access Denied');
  }

  // Support extensionless clean URLs (e.g. /wedding -> /wedding.html)
  if (!path.extname(safePath) && !fs.existsSync(safePath) && fs.existsSync(`${safePath}.html`)) {
    safePath = `${safePath}.html`;
  }

  serveFile(safePath, res, targetPath.startsWith('/admin/'));
});

function serveFile(filePath, res, isAdminPage = false) {
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    };
    if (isAdminPage) {
      headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive';
    }

    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  });
}

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    const ip = getLocalIp();
    console.log('====================================================');
    console.log('Siva Electronics & Home Appliances Server Running!');
    console.log(`Local Access:   http://localhost:${PORT}`);
    console.log(`Mobile/WiFi:    http://${ip}:${PORT}`);
    console.log(`Admin Panel:    http://localhost:${PORT}/admin/`);
    console.log('====================================================');
  });
}

module.exports = server;
