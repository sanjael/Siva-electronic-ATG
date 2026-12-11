const { requireAdmin } = require('../../lib/auth');
const { uploadImage } = require('../../lib/storage');
const { sendJson, readJsonBody } = require('../../lib/http');
const { validateImageSignature, sanitizeText } = require('../../lib/validation');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const session = requireAdmin(req, res, { checkCsrf: true });
  if (!session) return;

  try {
    const body = await readJsonBody(req, 8 * 1024 * 1024);
    const dataUrl = String(body.dataUrl || '');
    const filename = sanitizeText(body.filename || 'upload.jpg', 120);
    const folder = sanitizeText(body.folder || 'products', 30);

    const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return sendJson(res, 400, { ok: false, error: 'Invalid image data payload. Allowed: JPEG, PNG, WebP.' });
    }

    const mimeType = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    const check = validateImageSignature(buffer, mimeType);
    if (!check.valid) {
      return sendJson(res, 400, { ok: false, error: check.error });
    }

    const uploaded = await uploadImage(buffer, filename, folder, mimeType);
    return sendJson(res, 201, { ok: true, ...uploaded });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { ok: false, error: err.message || 'Upload failed' });
  }
};
