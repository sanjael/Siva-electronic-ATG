const { requireAdmin } = require('../../lib/auth');
const { readJson, writeJson } = require('../../lib/storage');
const { sendJson, readJsonBody } = require('../../lib/http');
const { sanitizeText, sanitizeUrl } = require('../../lib/validation');

module.exports = async (req, res) => {
  const isMutation = ['PUT', 'POST', 'PATCH'].includes(req.method);
  const session = requireAdmin(req, res, { checkCsrf: isMutation });
  if (!session) return;

  try {
    const [settingsDoc, galleryDoc] = await Promise.all([
      readJson('settings'),
      readJson('gallery')
    ]);

    if (req.method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        settings: settingsDoc.settings || {},
        gallery: galleryDoc.items || [],
        version: settingsDoc._version
      });
    }

    if (req.method === 'PUT' || req.method === 'POST' || req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const current = settingsDoc.settings || {};

      if (body.settings) {
        const s = body.settings;
        const nextSettings = {
          ...current,
          businessName: s.businessName !== undefined ? sanitizeText(s.businessName, 120) : current.businessName,
          tamilName: s.tamilName !== undefined ? sanitizeText(s.tamilName, 140) : current.tamilName,
          tagline: s.tagline !== undefined ? sanitizeText(s.tagline, 240) : current.tagline,
          logo: s.logo !== undefined ? (sanitizeUrl(s.logo) || current.logo) : current.logo,
          phone: s.phone !== undefined ? sanitizeText(s.phone, 40) : current.phone,
          altPhone: s.altPhone !== undefined ? sanitizeText(s.altPhone, 40) : current.altPhone,
          whatsapp: s.whatsapp !== undefined ? sanitizeText(s.whatsapp, 30).replace(/[^0-9]/g, '') : current.whatsapp,
          email: s.email !== undefined ? sanitizeText(s.email, 120) : current.email,
          address: s.address !== undefined ? sanitizeText(s.address, 300) : current.address,
          timing: s.timing !== undefined ? sanitizeText(s.timing, 140) : current.timing,
          landmarks: s.landmarks !== undefined ? sanitizeText(s.landmarks, 200) : current.landmarks,
          deliveryAreas: s.deliveryAreas !== undefined ? sanitizeText(s.deliveryAreas, 300) : current.deliveryAreas,
          aboutContent: s.aboutContent !== undefined ? sanitizeText(s.aboutContent, 2000) : current.aboutContent,
          announcement: s.announcement ? {
            enabled: Boolean(s.announcement.enabled),
            tag: sanitizeText(s.announcement.tag, 60),
            text: sanitizeText(s.announcement.text, 240),
            ctaLabel: sanitizeText(s.announcement.ctaLabel, 50)
          } : current.announcement,
          heroBanners: Array.isArray(s.heroBanners) ? s.heroBanners.map((b, i) => ({
            id: sanitizeText(b.id || `hero-${i + 1}`, 40),
            image: sanitizeUrl(b.image) || 'assets/images/siva-banner.jpg',
            badge: sanitizeText(b.badge, 80),
            title: sanitizeText(b.title, 180),
            subtitle: sanitizeText(b.subtitle, 280),
            active: b.active !== false
          })) : current.heroBanners,
          socialLinks: s.socialLinks ? {
            facebook: sanitizeUrl(s.socialLinks.facebook),
            instagram: sanitizeUrl(s.socialLinks.instagram),
            youtube: sanitizeUrl(s.socialLinks.youtube),
            mapsUrl: sanitizeUrl(s.socialLinks.mapsUrl)
          } : current.socialLinks,
          developerCredit: s.developerCredit ? {
            visible: Boolean(s.developerCredit.visible),
            text: sanitizeText(s.developerCredit.text, 80),
            url: sanitizeUrl(s.developerCredit.url)
          } : current.developerCredit,
          brandRates: (s.brandRates && typeof s.brandRates === 'object' && !Array.isArray(s.brandRates))
            ? Object.fromEntries(
                Object.entries(s.brandRates).slice(0, 1000).map(([k, v]) => {
                  const key = sanitizeText(k, 140);
                  const orig = v && v.originalPrice !== null && v.originalPrice !== undefined && v.originalPrice !== '' ? Number(v.originalPrice) : null;
                  const offer = v && v.offerPrice !== null && v.offerPrice !== undefined && v.offerPrice !== '' ? Number(v.offerPrice) : null;
                  return [key, {
                    originalPrice: (orig !== null && Number.isFinite(orig) && orig >= 0) ? orig : null,
                    offerPrice: (offer !== null && Number.isFinite(offer) && offer >= 0) ? offer : null
                  }];
                }).filter(([key, val]) => key && (val.originalPrice !== null || val.offerPrice !== null))
              )
            : current.brandRates
        };
        await writeJson('settings', { settings: nextSettings }, settingsDoc._version);
      }

      if (Array.isArray(body.gallery)) {
        const cleanGallery = body.gallery.map((g, i) => ({
          id: sanitizeText(g.id || `gal-${i + 1}`, 40),
          section: sanitizeText(g.section || 'Full Showroom View', 80),
          title: sanitizeText(g.title || 'Showroom Photo', 140),
          image: sanitizeUrl(g.image)
        })).filter(g => g.image);
        await writeJson('gallery', { items: cleanGallery }, galleryDoc._version);
      }

      const [updatedSettings, updatedGallery] = await Promise.all([
        readJson('settings'),
        readJson('gallery')
      ]);

      return sendJson(res, 200, {
        ok: true,
        settings: updatedSettings.settings,
        gallery: updatedGallery.items
      });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { ok: false, error: err.message });
  }
};
