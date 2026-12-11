const { clearSessionCookie } = require('../../lib/auth');
const { sendJson } = require('../../lib/http');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
};
