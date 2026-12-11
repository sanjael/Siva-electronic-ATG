const crypto = require('crypto');

const SESSION_COOKIE = 'siva_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_LOGIN_ATTEMPTS = 5;

const loginAttempts = new Map();

// Ephemeral fallback secret for local dev only if SESSION_SECRET is unset
const DEV_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
let devPasswordHash = null;

function isProduction() {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
}

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (isProduction()) {
    throw new Error('SESSION_SECRET environment variable must be configured in production.');
  }
  return DEV_FALLBACK_SECRET;
}

function getAdminConfig() {
  const username = (process.env.ADMIN_USERNAME || (isProduction() ? '' : 'admin')).trim().replace(/^['"]|['"]$/g, '');
  let passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim().replace(/^['"]|['"]$/g, '');

  if (!passwordHash && !isProduction()) {
    if (!devPasswordHash) {
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.scryptSync('SivaAdmin@2026', salt, 64).toString('hex');
      devPasswordHash = `${salt}:${hash}`;
    }
    passwordHash = devPasswordHash;
  }

  return { username, passwordHash };
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(payloadObj) {
  const secret = getSessionSecret();
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payloadB64, sig] = token.split('.');
  if (!payloadB64 || !sig) return null;

  const secret = getSessionSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  header.split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[k] = v;
    }
  });
  return cookies;
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry) return { allowed: true };
  if (now - entry.firstAttempt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.delete(ip);
    return { allowed: true };
  }
  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    const retryAfterSec = Math.ceil((RATE_LIMIT_WINDOW_MS - (now - entry.firstAttempt)) / 1000);
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true };
}

function recordFailedAttempt(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.firstAttempt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAttempt: now });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(ip) {
  loginAttempts.delete(ip);
}

function createSessionCookie(username) {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const payload = {
    sub: username,
    role: 'admin',
    csrf: csrfToken,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS
  };
  const token = signToken(payload);
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ];
  if (isProduction()) parts.push('Secure');
  return { cookie: parts.join('; '), csrfToken, expiresAt: payload.exp };
}

function clearSessionCookie() {
  const parts = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isProduction()) parts.push('Secure');
  return parts.join('; ');
}

function requireAdmin(req, res, { checkCsrf = false } = {}) {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE];
  const session = verifyToken(token);
  if (!session || session.role !== 'admin') {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: 'Unauthorized. Please log in.' }));
    return null;
  }

  if (checkCsrf) {
    const headerCsrf = req.headers['x-csrf-token'];
    if (!headerCsrf || headerCsrf !== session.csrf) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: 'Invalid or missing CSRF token.' }));
      return null;
    }
  }

  return session;
}

module.exports = {
  getAdminConfig,
  verifyPassword,
  getClientIp,
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts,
  createSessionCookie,
  clearSessionCookie,
  requireAdmin,
  isProduction
};
