const { requireAdmin } = require('../../lib/auth');
const { readJson, writeJson } = require('../../lib/storage');
const { sendJson, readJsonBody, getQuery } = require('../../lib/http');
const { sanitizeText, sanitizeUrl, validateNumber } = require('../../lib/validation');

module.exports = async (req, res) => {
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  const session = requireAdmin(req, res, { checkCsrf: isMutation });
  if (!session) return;

  try {
    const doc = await readJson('wedding-packages');
    const items = doc.items || [];

    if (req.method === 'GET') {
      return sendJson(res, 200, { ok: true, items, version: doc._version, updatedAt: doc.updatedAt });
    }

    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const name = sanitizeText(body.name, 140);
      if (!name) return sendJson(res, 400, { ok: false, error: 'Package name is required.' });

      const orig = validateNumber(body.originalPrice, { min: 0, allowNull: true });
      const offer = validateNumber(body.offerPrice, { min: 0, allowNull: true });
      if ((orig && typeof orig === 'object') || (offer && typeof offer === 'object')) {
        return sendJson(res, 400, { ok: false, error: 'Prices must be valid non-negative numbers.' });
      }
      if (typeof orig === 'number' && typeof offer === 'number' && orig > 0 && offer > orig) {
        return sendJson(res, 400, { ok: false, error: 'Offer price cannot exceed original price.' });
      }

      const pkg = {
        id: sanitizeText(body.id || `pkg-${Date.now().toString(36)}`, 60),
        name,
        tamilName: sanitizeText(body.tamilName, 140),
        category: sanitizeText(body.category || 'Custom Wedding Packages', 80),
        description: sanitizeText(body.description, 1500),
        includedProductIds: Array.isArray(body.includedProductIds)
          ? body.includedProductIds.map(x => sanitizeText(x, 60)).filter(Boolean)
          : [],
        originalPrice: typeof orig === 'number' ? orig : null,
        offerPrice: typeof offer === 'number' ? offer : null,
        images: Array.isArray(body.images) ? body.images.map(sanitizeUrl).filter(Boolean) : ['assets/images/siva-banner.jpg'],
        isActive: body.isActive !== false,
        isFeatured: Boolean(body.isFeatured),
        updatedAt: new Date().toISOString()
      };

      const idx = items.findIndex(p => p.id === pkg.id);
      const nextItems = idx >= 0
        ? items.map((p, i) => (i === idx ? pkg : p))
        : [pkg, ...items];

      const saved = await writeJson('wedding-packages', { items: nextItems }, doc._version);
      return sendJson(res, idx >= 0 ? 200 : 201, { ok: true, package: pkg, items: saved.items, version: saved._version });
    }

    if (req.method === 'DELETE') {
      const query = getQuery(req);
      const id = query.id || (await readJsonBody(req).catch(() => ({}))).id;
      if (!id) return sendJson(res, 400, { ok: false, error: 'Package ID is required.' });
      const nextItems = items.filter(p => p.id !== id);
      const saved = await writeJson('wedding-packages', { items: nextItems }, doc._version);
      return sendJson(res, 200, { ok: true, items: saved.items, version: saved._version });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { ok: false, error: err.message });
  }
};
