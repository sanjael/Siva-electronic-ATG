const { requireAdmin } = require('../../lib/auth');
const { readJson, writeJson } = require('../../lib/storage');
const { sendJson, readJsonBody, getQuery } = require('../../lib/http');
const { validateProductPayload } = require('../../lib/validation');

module.exports = async (req, res) => {
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  const session = requireAdmin(req, res, { checkCsrf: isMutation });
  if (!session) return;

  try {
    const doc = await readJson('products');
    const items = doc.items || [];

    if (req.method === 'GET') {
      return sendJson(res, 200, { ok: true, items, version: doc._version, updatedAt: doc.updatedAt });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const check = validateProductPayload(body, false);
      if (!check.valid) {
        return sendJson(res, 400, { ok: false, error: check.errors.join(' ') });
      }
      if (items.some(p => p.id === check.data.id)) {
        check.data.id = `${check.data.id}-${Date.now().toString(36)}`;
      }
      const nextItems = [check.data, ...items];
      const saved = await writeJson('products', { items: nextItems }, doc._version);
      return sendJson(res, 201, { ok: true, product: check.data, items: saved.items, version: saved._version });
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      const body = await readJsonBody(req);

      // Bulk actions support
      if (body.bulkAction && Array.isArray(body.ids)) {
        const idSet = new Set(body.ids);
        const nextItems = items.map(p => {
          if (!idSet.has(p.id)) return p;
          if (body.bulkAction === 'publish') return { ...p, isActive: true, isDraft: false, updatedAt: new Date().toISOString() };
          if (body.bulkAction === 'hide') return { ...p, isActive: false, updatedAt: new Date().toISOString() };
          if (body.bulkAction === 'out_of_stock') return { ...p, stockStatus: 'out_of_stock', inStock: false, updatedAt: new Date().toISOString() };
          if (body.bulkAction === 'in_stock') return { ...p, stockStatus: 'in_stock', inStock: true, updatedAt: new Date().toISOString() };
          return p;
        });
        const saved = await writeJson('products', { items: nextItems }, doc._version);
        return sendJson(res, 200, { ok: true, items: saved.items, version: saved._version });
      }

      const id = body.id;
      const idx = items.findIndex(p => p.id === id);
      if (idx === -1) {
        return sendJson(res, 404, { ok: false, error: 'Product not found.' });
      }
      const existing = items[idx];
      const merged = { ...existing, ...body };
      const check = validateProductPayload(merged, true);
      if (!check.valid) {
        return sendJson(res, 400, { ok: false, error: check.errors.join(' ') });
      }
      check.data.id = existing.id;
      check.data.createdAt = existing.createdAt || check.data.updatedAt;
      const nextItems = [...items];
      nextItems[idx] = check.data;
      const saved = await writeJson('products', { items: nextItems }, doc._version);
      return sendJson(res, 200, { ok: true, product: check.data, items: saved.items, version: saved._version });
    }

    if (req.method === 'DELETE') {
      const query = getQuery(req);
      let ids = query.id ? [query.id] : [];
      if (ids.length === 0) {
        const body = await readJsonBody(req).catch(() => ({}));
        if (Array.isArray(body.ids)) ids = body.ids;
        else if (body.id) ids = [body.id];
      }
      if (ids.length === 0) {
        return sendJson(res, 400, { ok: false, error: 'Product ID is required.' });
      }
      const idSet = new Set(ids);
      const nextItems = items.filter(p => !idSet.has(p.id));
      if (nextItems.length === items.length) {
        return sendJson(res, 404, { ok: false, error: 'Product not found.' });
      }
      const saved = await writeJson('products', { items: nextItems }, doc._version);
      return sendJson(res, 200, { ok: true, items: saved.items, version: saved._version });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { ok: false, error: err.message || 'Server error' });
  }
};
