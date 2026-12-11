const { readJson } = require('../../lib/storage');
const { sendJson } = require('../../lib/http');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  try {
    const doc = await readJson('wedding-packages');
    const items = (doc.items || []).filter(p => p.isActive !== false);
    return sendJson(res, 200, { ok: true, items, updatedAt: doc.updatedAt });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
