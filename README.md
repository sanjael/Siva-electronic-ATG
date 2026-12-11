# Siva Electronics & Home Appliances — Aranthangi (ATG)

Production-ready HTML5, CSS3, Vanilla ES6+ JavaScript, and Node.js Serverless retail product catalogue with a secure `/admin/` panel and Vercel Blob persistence.

## 1. Local Installation

```bash
npm install
npm run seed
```

## 2. Vercel Blob Setup

1. Create a **Blob Store** in your Vercel Project Dashboard under **Storage**.
2. Copy the `BLOB_READ_WRITE_TOKEN` into your Vercel Environment Variables (and `.env` for cloud-backed local testing).
3. When `BLOB_READ_WRITE_TOKEN` is unset locally, the server uses `.data/` JSON files and `.data/uploads/` automatically so every workflow can be tested offline.

## 3. Environment Variables

Copy `.env.example` to `.env` and configure:
- `BLOB_READ_WRITE_TOKEN`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH`
- `SESSION_SECRET` (32+ random hex chars)

## 4. Admin Account Configuration

Generate a secure scrypt password hash:

```bash
npm run hash-password -- "YourStrongPassword"
```

Paste the `salt:hash` output into `ADMIN_PASSWORD_HASH`.
*(In local development mode without `ADMIN_PASSWORD_HASH` set, the server uses temporary dev credentials `admin` / `SivaAdmin@2026`.)*

## 5. Initial Image & Product Import

```bash
npm run seed
```

This generates `data/products.json`, `data/categories.json`, `data/wedding-packages.json`, `data/settings.json`, `data/gallery.json`, and `data/image-manifest.json`.

## 6. Local Testing

```bash
npm start
```

- Storefront: `http://localhost:3000`
- Admin Panel: `http://localhost:3000/admin/`

## 7. Vercel Deployment

1. Push the repository to GitHub (`.env` and `.data/` are gitignored).
2. Import the repository in Vercel and set the 4 environment variables above.
3. Deploy — `vercel.json` configures clean URLs (`/admin/`, `/product/:id`), `no-store` API caching, and `noindex` headers for `/admin/`.

## 8. Existing Custom Domain Configuration

In Vercel **Project Settings → Domains**, attach your existing custom domain without overwriting DNS records you already have in place.
