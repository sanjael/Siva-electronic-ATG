const { readJson } = require('../lib/storage');
const { sendJson, getQuery } = require('../lib/http');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  try {
    const query = getQuery(req);
    const reqPath = (req.url || '').split('?')[0];
    const type = query.type || reqPath.replace(/^\/api\/public\/?/, '');

    if (type === 'catalog') {
      const [productsDoc, categoriesDoc, packagesDoc, settingsDoc, galleryDoc] = await Promise.all([
        readJson('products'),
        readJson('categories'),
        readJson('wedding-packages'),
        readJson('settings'),
        readJson('gallery')
      ]);

      const activeCategories = (categoriesDoc.items || [])
        .filter(c => c.isActive !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      const activeCatIds = new Set(activeCategories.map(c => c.id));

      const publicProducts = (productsDoc.items || []).filter(
        p => p.isActive !== false && !p.isDraft && activeCatIds.has(p.category)
      );
      const publicPackages = (packagesDoc.items || []).filter(p => p.isActive !== false);

      return sendJson(res, 200, {
        ok: true,
        updatedAt: `${productsDoc.updatedAt}|${settingsDoc.updatedAt}|${galleryDoc.updatedAt}`,
        version: productsDoc._version || 1,
        products: publicProducts,
        categories: activeCategories,
        weddingPackages: publicPackages,
        settings: settingsDoc.settings || {},
        gallery: galleryDoc.items || []
      });
    }

    if (type === 'products') {
      const doc = await readJson('products');
      const activeProducts = (doc.items || []).filter(p => p.isActive !== false && !p.isDraft);
      if (query.id) {
        const product = activeProducts.find(p => p.id === query.id || p.sku === query.id);
        if (!product) return sendJson(res, 404, { ok: false, error: 'Product not found' });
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
    }

    if (type === 'categories') {
      const doc = await readJson('categories');
      const items = (doc.items || [])
        .filter(c => c.isActive !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      return sendJson(res, 200, { ok: true, items, updatedAt: doc.updatedAt });
    }

    if (type === 'wedding-packages') {
      const doc = await readJson('wedding-packages');
      const items = (doc.items || []).filter(p => p.isActive !== false);
      return sendJson(res, 200, { ok: true, items, updatedAt: doc.updatedAt });
    }

    if (type === 'settings') {
      const doc = await readJson('settings');
      return sendJson(res, 200, { ok: true, settings: doc.settings || {}, updatedAt: doc.updatedAt });
    }

    if (type === 'gallery') {
      const doc = await readJson('gallery');
      return sendJson(res, 200, { ok: true, items: doc.items || [], updatedAt: doc.updatedAt });
    }

    return sendJson(res, 404, { ok: false, error: 'Unknown public endpoint' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message || 'Server error' });
  }
};
