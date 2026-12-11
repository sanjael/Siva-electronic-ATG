const { requireAdmin } = require('../../lib/auth');
const { readJson, writeJson } = require('../../lib/storage');
const { sendJson, readJsonBody } = require('../../lib/http');

module.exports = async (req, res) => {
  const isMutation = req.method === 'POST';
  const session = requireAdmin(req, res, { checkCsrf: isMutation });
  if (!session) return;

  try {
    if (req.method === 'GET') {
      const [products, categories, packages, settings, gallery] = await Promise.all([
        readJson('products'),
        readJson('categories'),
        readJson('wedding-packages'),
        readJson('settings'),
        readJson('gallery')
      ]);
      return sendJson(res, 200, {
        ok: true,
        exportedAt: new Date().toISOString(),
        products: products.items || [],
        categories: categories.items || [],
        weddingPackages: packages.items || [],
        settings: settings.settings || {},
        gallery: gallery.items || []
      });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req, 6 * 1024 * 1024);
      if (Array.isArray(body.products)) await writeJson('products', { items: body.products });
      if (Array.isArray(body.categories)) await writeJson('categories', { items: body.categories });
      if (Array.isArray(body.weddingPackages)) await writeJson('wedding-packages', { items: body.weddingPackages });
      if (body.settings && typeof body.settings === 'object') await writeJson('settings', { settings: body.settings });
      if (Array.isArray(body.gallery)) await writeJson('gallery', { items: body.gallery });
      return sendJson(res, 200, { ok: true, message: 'Backup restored successfully.' });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { ok: false, error: err.message });
  }
};
