const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

function sanitizeText(val, maxLen = 500) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeUrl(url) {
  if (!url) return '';
  const s = String(url).trim();
  if (s.startsWith('/') || s.startsWith('assets/') || s.startsWith('https://') || s.startsWith('http://')) {
    return s.slice(0, 1000);
  }
  return '';
}

function validateNumber(val, { min = 0, allowNull = true } = {}) {
  if (val === null || val === undefined || val === '') {
    return allowNull ? null : { error: 'Number is required.' };
  }
  const num = Number(val);
  if (!Number.isFinite(num) || num < min) {
    return { error: `Value must be a valid number >= ${min}.` };
  }
  return num;
}

function computeDiscountPercent(originalPrice, offerPrice) {
  if (!originalPrice || !offerPrice || originalPrice <= 0 || offerPrice >= originalPrice) {
    return 0;
  }
  return Math.round(((originalPrice - offerPrice) / originalPrice) * 100);
}

function validateProductPayload(body, isUpdate = false) {
  const errors = [];
  const name = sanitizeText(body.name, 160);
  const category = sanitizeText(body.category, 60);
  const subcategory = sanitizeText(body.subcategory, 80);
  const brand = sanitizeText(body.brand, 80);
  const modelNumber = sanitizeText(body.modelNumber, 80);
  const sku = sanitizeText(body.sku || body.id, 60);
  const shortDescription = sanitizeText(body.shortDescription || body.subName, 240);
  const fullDescription = sanitizeText(body.fullDescription || body.description, 3000);
  const badge = sanitizeText(body.badge, 40);

  if (!name) errors.push('Product name is required.');
  if (!category) errors.push('Category is required.');
  if (!brand) errors.push('Brand is required.');

  const originalPrice = validateNumber(body.originalPrice, { min: 0, allowNull: true });
  const offerPrice = validateNumber(body.offerPrice ?? body.price, { min: 0, allowNull: true });

  if (originalPrice && typeof originalPrice === 'object' && originalPrice.error) {
    errors.push(`Original price: ${originalPrice.error}`);
  }
  if (offerPrice && typeof offerPrice === 'object' && offerPrice.error) {
    errors.push(`Offer price: ${offerPrice.error}`);
  }
  if (typeof originalPrice === 'number' && typeof offerPrice === 'number' && originalPrice > 0 && offerPrice > originalPrice) {
    errors.push('Offer price cannot be greater than original price.');
  }

  const images = Array.isArray(body.images)
    ? body.images.map(sanitizeUrl).filter(Boolean)
    : body.image
      ? [sanitizeUrl(body.image)].filter(Boolean)
      : [];

  const specs = {};
  if (body.specs && typeof body.specs === 'object' && !Array.isArray(body.specs)) {
    for (const [k, v] of Object.entries(body.specs)) {
      const sk = sanitizeText(k, 60);
      const sv = sanitizeText(v, 240);
      if (sk && sv) specs[sk] = sv;
    }
  }

  const features = Array.isArray(body.features)
    ? body.features.map(f => sanitizeText(f, 240)).filter(Boolean)
    : [];

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const cleanOrig = typeof originalPrice === 'number' ? originalPrice : null;
  const cleanOffer = typeof offerPrice === 'number' ? offerPrice : null;
  const discount = computeDiscountPercent(cleanOrig, cleanOffer);
  const stockStatus = ['in_stock', 'out_of_stock', 'draft'].includes(body.stockStatus)
    ? body.stockStatus
    : (body.inStock === false ? 'out_of_stock' : 'in_stock');

  return {
    valid: true,
    data: {
      id: sku || `${category}-${Date.now()}`,
      sku: sku || '',
      name,
      subName: shortDescription,
      shortDescription,
      fullDescription,
      category,
      subcategory,
      brand,
      modelNumber,
      originalPrice: cleanOrig,
      offerPrice: cleanOffer,
      price: cleanOffer ?? cleanOrig ?? null,
      discount,
      badge,
      stockStatus,
      inStock: stockStatus === 'in_stock',
      isFeatured: Boolean(body.isFeatured),
      isActive: body.isActive !== false,
      isDraft: Boolean(body.isDraft),
      image: images[0] || 'assets/images/siva-logo.jpg',
      images,
      features,
      specs,
      updatedAt: new Date().toISOString(),
      ...(isUpdate ? {} : { createdAt: new Date().toISOString() })
    }
  };
}

function validateImageSignature(buffer, mimeType) {
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return { valid: false, error: 'Unsupported image format. Allowed: JPEG, PNG, WebP.' };
  }
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { valid: false, error: 'Empty image file.' };
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    return { valid: false, error: 'Image exceeds 5MB limit.' };
  }

  // Magic byte verification
  const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
  const isWebp =
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP';

  if ((mimeType === 'image/jpeg' && !isJpeg) ||
      (mimeType === 'image/png' && !isPng) ||
      (mimeType === 'image/webp' && !isWebp)) {
    return { valid: false, error: 'Image file signature does not match declared MIME type.' };
  }

  return { valid: true };
}

module.exports = {
  sanitizeText,
  sanitizeUrl,
  validateNumber,
  computeDiscountPercent,
  validateProductPayload,
  validateImageSignature
};
