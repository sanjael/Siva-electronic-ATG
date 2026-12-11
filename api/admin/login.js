const {
  getAdminConfig,
  verifyPassword,
  getClientIp,
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts,
  createSessionCookie
} = require('../../lib/auth');
const { sendJson, readJsonBody } = require('../../lib/http');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return sendJson(
      res,
      429,
      { ok: false, error: `Too many login attempts. Try again in ${limit.retryAfterSec}s.` },
      { 'Retry-After': String(limit.retryAfterSec) }
    );
  }

  try {
    const body = await readJsonBody(req, 32 * 1024);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    const config = getAdminConfig();
    if (!config.username || !config.passwordHash) {
      return sendJson(res, 500, { ok: false, error: 'Admin credentials not configured on server.' });
    }

    if (username !== config.username || !verifyPassword(password, config.passwordHash)) {
      recordFailedAttempt(ip);
      return sendJson(res, 401, { ok: false, error: 'Invalid username or password.' });
    }

    clearFailedAttempts(ip);
    const { cookie, csrfToken, expiresAt } = createSessionCookie(username);
    return sendJson(
      res,
      200,
      { ok: true, username, csrfToken, expiresAt },
      { 'Set-Cookie': cookie }
    );
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { ok: false, error: err.message || 'Login failed' });
  }
};
