const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT_DIR = path.resolve(__dirname, '..');
const SEED_DIR = path.join(ROOT_DIR, 'data');
const LOCAL_DATA_DIR = process.env.VERCEL === '1'
  ? path.join(os.tmpdir(), 'siva-data')
  : path.join(ROOT_DIR, '.data');
const LOCAL_UPLOAD_DIR = path.join(LOCAL_DATA_DIR, 'uploads');

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN && process.env.BLOB_READ_WRITE_TOKEN.trim());
}

function getBlobClient() {
  return require('@vercel/blob');
}

function ensureLocalDirs() {
  if (!fs.existsSync(LOCAL_DATA_DIR)) fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  if (!fs.existsSync(LOCAL_UPLOAD_DIR)) fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
}

function getSeedFilePath(key) {
  return path.join(SEED_DIR, `${key}.json`);
}

function getLocalFilePath(key) {
  return path.join(LOCAL_DATA_DIR, `${key}.json`);
}

function readSeedDefault(key) {
  const seedPath = getSeedFilePath(key);
  if (fs.existsSync(seedPath)) {
    return JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  }
  return { _version: 1, updatedAt: new Date().toISOString(), items: [] };
}

const BLOB_URL_CACHE = new Map();
const BLOB_DATA_CACHE = new Map();
const CACHE_TTL_MS = 30 * 1000; // 30s in-memory cache to minimize Vercel Blob list() ops

async function readJson(key) {
  if (hasBlobToken()) {
    const cached = BLOB_DATA_CACHE.get(key);
    if (cached && (Date.now() - cached.ts) < CACHE_TTL_MS) {
      return cached.data;
    }

    let blobUrl = BLOB_URL_CACHE.get(key);
    if (!blobUrl) {
      const { list } = getBlobClient();
      const blobPath = `data/${key}.json`;
      const { blobs } = await list({ prefix: blobPath, limit: 1 });
      if (blobs && blobs.length > 0) {
        blobUrl = blobs[0].url;
        BLOB_URL_CACHE.set(key, blobUrl);
      }
    }

    if (blobUrl) {
      const resp = await fetch(`${blobUrl}?t=${Date.now()}`, { cache: 'no-store' });
      if (resp.ok) {
        const json = await resp.json();
        BLOB_DATA_CACHE.set(key, { data: json, ts: Date.now() });
        return json;
      }
      BLOB_URL_CACHE.delete(key);
    }
    // Seed initial data into Vercel Blob if missing
    const seed = readSeedDefault(key);
    await writeJson(key, seed);
    return seed;
  }

  ensureLocalDirs();
  const localPath = getLocalFilePath(key);
  if (!fs.existsSync(localPath)) {
    const seed = readSeedDefault(key);
    fs.writeFileSync(localPath, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  return JSON.parse(fs.readFileSync(localPath, 'utf8'));
}

async function writeJson(key, data, expectedVersion = null) {
  const current = await readJsonRawOrNull(key);
  if (expectedVersion !== null && current && typeof current._version === 'number' && current._version !== expectedVersion) {
    const err = new Error('Write conflict: data was modified by another request. Please refresh and try again.');
    err.statusCode = 409;
    throw err;
  }

  const nextVersion = current && typeof current._version === 'number' ? current._version + 1 : 1;
  const payload = {
    ...data,
    _version: nextVersion,
    updatedAt: new Date().toISOString()
  };

  if (hasBlobToken()) {
    const { put } = getBlobClient();
    const result = await put(`data/${key}.json`, JSON.stringify(payload, null, 2), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json; charset=utf-8',
      cacheControlMaxAge: 0
    });
    if (result && result.url) BLOB_URL_CACHE.set(key, result.url);
    BLOB_DATA_CACHE.set(key, { data: payload, ts: Date.now() });
    return payload;
  }

  ensureLocalDirs();
  const localPath = getLocalFilePath(key);
  const tmpPath = `${localPath}.tmp.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpPath, localPath);
  return payload;
}

async function readJsonRawOrNull(key) {
  try {
    if (hasBlobToken()) {
      const { list } = getBlobClient();
      const { blobs } = await list({ prefix: `data/${key}.json`, limit: 1 });
      if (!blobs || blobs.length === 0) return null;
      const resp = await fetch(`${blobs[0].url}?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) return null;
      return await resp.json();
    }
    const localPath = getLocalFilePath(key);
    if (!fs.existsSync(localPath)) return null;
    return JSON.parse(fs.readFileSync(localPath, 'utf8'));
  } catch {
    return null;
  }
}

async function uploadImage(buffer, filename, folder = 'products', contentType = 'image/jpeg') {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
  const stampedName = `${Date.now()}-${safeName}`;
  const safeFolder = ['products', 'categories', 'banners', 'showroom'].includes(folder) ? folder : 'products';

  if (hasBlobToken()) {
    const { put } = getBlobClient();
    const blob = await put(`images/${safeFolder}/${stampedName}`, buffer, {
      access: 'public',
      addRandomSuffix: false,
      contentType
    });
    return { url: blob.url, pathname: blob.pathname, storage: 'vercel-blob' };
  }

  ensureLocalDirs();
  const folderDir = path.join(LOCAL_UPLOAD_DIR, safeFolder);
  if (!fs.existsSync(folderDir)) fs.mkdirSync(folderDir, { recursive: true });
  const filePath = path.join(folderDir, stampedName);
  fs.writeFileSync(filePath, buffer);
  return {
    url: `/uploads/${safeFolder}/${stampedName}`,
    pathname: `images/${safeFolder}/${stampedName}`,
    storage: 'local'
  };
}

async function deleteImage(urlOrPath) {
  if (!urlOrPath) return { deleted: false };
  if (hasBlobToken() && urlOrPath.startsWith('http')) {
    const { del } = getBlobClient();
    await del(urlOrPath);
    return { deleted: true };
  }
  if (urlOrPath.startsWith('/uploads/')) {
    const rel = urlOrPath.replace(/^\/uploads\//, '');
    const target = path.normalize(path.join(LOCAL_UPLOAD_DIR, rel));
    if (target.startsWith(LOCAL_UPLOAD_DIR) && fs.existsSync(target)) {
      fs.unlinkSync(target);
      return { deleted: true };
    }
  }
  return { deleted: false };
}

module.exports = {
  readJson,
  writeJson,
  uploadImage,
  deleteImage,
  hasBlobToken,
  LOCAL_UPLOAD_DIR
};
