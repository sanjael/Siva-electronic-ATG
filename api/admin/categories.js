const { requireAdmin } = require('../../lib/auth');
const { readJson, writeJson } = require('../../lib/storage');
const { sendJson, readJsonBody, getQuery } = require('../../lib/http');
const { sanitizeText, sanitizeUrl } = require('../../lib/validation');

module.exports = async (req, res) => {
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  const session = requireAdmin(req, res, { checkCsrf: isMutation });
  if (!session) return;

  try {
    const doc = await readJson('categories');
    const items = doc.items || [];

    if (req.method === 'GET') {
      return sendJson(res, 200, { ok: true, items, version: doc._version, updatedAt: doc.updatedAt });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const name = sanitizeText(body.name, 100);
      if (!name) return sendJson(res, 400, { ok: false, error: 'Category name is required.' });
      const id = sanitizeText(body.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), 50);
      if (items.some(c => c.id === id)) {
        return sendJson(res, 400, { ok: false, error: 'Category ID already exists.' });
      }
      const cat = {
        id,
        name,
        tamilName: sanitizeText(body.tamilName, 100),
        icon: sanitizeText(body.icon || '📦', 12),
        image: sanitizeUrl(body.image) || 'assets/images/siva-banner.jpg',
        order: Number(body.order) || items.length + 1,
        isActive: body.isActive !== false,
        subcategories: Array.isArray(body.subcategories)
          ? body.subcategories.map(s => sanitizeText(s, 80)).filter(Boolean)
          : []
      };
      const saved = await writeJson('categories', { items: [...items, cat] }, doc._version);
      return sendJson(res, 201, { ok: true, category: cat, items: saved.items, version: saved._version });
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const idx = items.findIndex(c => c.id === body.id);
      if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Category not found.' });
      const existing = items[idx];
      const updated = {
        ...existing,
        name: body.name !== undefined ? sanitizeText(body.name, 100) : existing.name,
        tamilName: body.tamilName !== undefined ? sanitizeText(body.tamilName, 100) : existing.tamilName,
        icon: body.icon !== undefined ? sanitizeText(body.icon, 12) : existing.icon,
        image: body.image !== undefined ? (sanitizeUrl(body.image) || existing.image) : existing.image,
        order: body.order !== undefined ? Number(body.order) : existing.order,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
        subcategories: Array.isArray(body.subcategories)
          ? body.subcategories.map(s => sanitizeText(s, 80)).filter(Boolean)
          : existing.subcategories
      };
      const nextItems = [...items];
      nextItems[idx] = updated;
      const saved = await writeJson('categories', { items: nextItems }, doc._version);
      return sendJson(res, 200, { ok: true, category: updated, items: saved.items, version: saved._version });
    }

    if (req.method === 'DELETE') {
      const query = getQuery(req);
      const id = query.id || (await readJsonBody(req).catch(() => ({}))).id;
      if (!id) return sendJson(res, 400, { ok: false, error: 'Category ID is required.' });

      const prodDoc = await readJson('products');
      const usedCount = (prodDoc.items || []).filter(p => p.category === id).length;
      if (usedCount > 0) {
        return sendJson(res, 409, {
          ok: false,
          error: `Cannot delete category "${id}" because ${usedCount} product(s) still belong to it. Reassign or delete them first.`
        });
      }

      const nextItems = items.filter(c => c.id !== id);
      const saved = await writeJson('categories', { items: nextItems }, doc._version);
      return sendJson(res, 200, { ok: true, items: saved.items, version: saved._version });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { ok: false, error: err.message });
  }
};
