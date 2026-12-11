const { readJson } = require('../../lib/storage');
const { sendJson, getQuery } = require('../../lib/http');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  try {
    const query = getQuery(req);
    const doc = await readJson('products');
    const activeProducts = (doc.items || []).filter(p => p.isActive !== false && !p.isDraft);

    if (query.id) {
      const product = activeProducts.find(p => p.id === query.id || p.sku === query.id);
      if (!product) {
        return sendJson(res, 404, { ok: false, error: 'Product not found' });
      }
      const related = activeProducts
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);
      return sendJson(res, 200, { ok: true, product, related, updatedAt: doc.updatedAt });
    }

    return sendJson(res, 200, {
      ok: true,
      items: activeProducts,
      total: activeProducts.length,
      updatedAt: doc.updatedAt
    });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message || 'Failed to fetch products' });
  }
};
