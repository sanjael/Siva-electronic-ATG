const { requireAdmin } = require('../../lib/auth');
const { sendJson } = require('../../lib/http');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  const session = requireAdmin(req, res);
  if (!session) return;
  return sendJson(res, 200, {
    ok: true,
    username: session.sub,
    csrfToken: session.csrf,
    expiresAt: session.exp
  });
};
