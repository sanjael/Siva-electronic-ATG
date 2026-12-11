const { readJson } = require('../../lib/storage');
const { sendJson } = require('../../lib/http');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  try {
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
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message || 'Failed to load catalog' });
  }
};
