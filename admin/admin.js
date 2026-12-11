let csrfToken = '';
let products = [];
let categories = [];
let packages = [];
let settings = {};
let gallery = [];
let formImages = [];

document.addEventListener('DOMContentLoaded', async () => {
  const ok = await checkSession();
  if (!ok) return;
  bindTabs();
  bindForms();
  await loadAllAdminData();
});

async function checkSession() {
  try {
    const res = await fetch('/api/admin/session', { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      window.location.href = '/siva.html';
      return false;
    }
    csrfToken = data.csrfToken;
    return true;
  } catch {
    window.location.href = '/siva.html';
    return false;
  }
}

async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.method && options.method !== 'GET') {
    headers['x-csrf-token'] = csrfToken;
  }
  if (options.body && typeof options.body === 'string') {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, { ...options, headers, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    window.location.href = '/siva.html';
  }
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function showAlert(msg, type = 'success') {
  const el = document.getElementById('globalAlert');
  el.textContent = msg;
  el.className = `alert show ${type}`;
  setTimeout(() => el.classList.remove('show'), 4000);
}

function bindTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.style.display = 'none');
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).style.display = 'block';
    });
  });
}

async function loadAllAdminData() {
  try {
    const [pRes, cRes, wRes, sRes] = await Promise.all([
      apiFetch('/api/admin/products'),
      apiFetch('/api/admin/categories'),
      apiFetch('/api/admin/wedding-packages'),
      apiFetch('/api/admin/settings')
    ]);
    products = pRes.items || [];
    categories = cRes.items || [];
    packages = wRes.items || [];
    settings = sRes.settings || {};
    gallery = sRes.gallery || [];

    renderOverview();
    renderProductsTable();
    populateCategorySelects();
    renderCategoriesTable();
    renderPackagesTable();
    initBrandRateControls();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

function renderOverview() {
  const total = products.length;
  const active = products.filter(p => p.isActive !== false && !p.isDraft).length;
  const hidden = products.filter(p => p.isActive === false || p.isDraft).length;
  const out = products.filter(p => p.stockStatus === 'out_of_stock').length;
  const offers = products.filter(p => (p.discount || 0) > 0).length;

  document.getElementById('statsGrid').innerHTML = [
    ['Total Products', total],
    ['Active Products', active],
    ['Hidden / Draft', hidden],
    ['Out of Stock', out],
    ['With Offers', offers],
    ['Categories', categories.length],
    ['Wedding Packages', packages.length]
  ].map(([label, val]) => `
    <div class="stat-card">
      <div class="stat-value">${val}</div>
      <div class="stat-label">${label}</div>
    </div>
  `).join('');

  const recent = [...products].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)).slice(0, 5);
  document.getElementById('recentUpdatesTable').innerHTML = `
    <table>
      <thead><tr><th>Product</th><th>Category</th><th>Offer Price</th><th>Updated</th></tr></thead>
      <tbody>
        ${recent.map(p => `<tr><td>${p.name}</td><td>${p.category}</td><td>${p.offerPrice ? '₹' + p.offerPrice : 'Contact'}</td><td>${(p.updatedAt || '').slice(0, 10)}</td></tr>`).join('')}
      </tbody>
    </table>
  `;
}

function populateCategorySelects() {
  const catOpts = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  document.getElementById('prodCategory').innerHTML = catOpts;
  document.getElementById('adminProdCatFilter').innerHTML = `<option value="all">All Categories</option>${catOpts}`;
  updateSubcategoryOptions();
}

function updateSubcategoryOptions(selected = '') {
  const catId = document.getElementById('prodCategory').value;
  const cat = categories.find(c => c.id === catId);
  const subs = (cat && cat.subcategories) ? cat.subcategories : [];
  const subEl = document.getElementById('prodSubcategory');
  subEl.innerHTML = `<option value="">-- Select --</option>` + subs.map(s => `<option value="${s}">${s}</option>`).join('');
  if (selected) subEl.value = selected;
}

function renderProductsTable() {
  const q = (document.getElementById('adminProdSearch').value || '').toLowerCase();
  const cat = document.getElementById('adminProdCatFilter').value || 'all';
  const filtered = products.filter(p => {
    if (cat !== 'all' && p.category !== cat) return false;
    if (q && !`${p.name} ${p.brand} ${p.sku || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  document.getElementById('adminProductsBody').innerHTML = filtered.map(p => {
    const origVal = p.originalPrice ?? '';
    const offerVal = (p.offerPrice ?? p.price) ?? '';
    const disc = (Number(origVal) > 0 && Number(offerVal) > 0 && Number(offerVal) < Number(origVal))
      ? Math.round(((Number(origVal) - Number(offerVal)) / Number(origVal)) * 100)
      : 0;
    return `
      <tr>
        <td><input type="checkbox" class="prod-chk" value="${p.id}"></td>
        <td><strong>${p.name}</strong><div style="font-size:0.75rem;color:#64748B;">${p.id}</div></td>
        <td>${p.category}</td>
        <td>${p.brand}</td>
        <td>
          <div style="display:flex;flex-direction:column;gap:0.35rem;min-width:170px;">
            <div style="display:flex;align-items:center;gap:0.35rem;">
              <span style="font-size:0.72rem;color:#64748B;width:54px;">Original:</span>
              <input type="number" id="orig_${p.id}" min="0" placeholder="₹ MRP" value="${origVal}" style="width:95px;padding:0.25rem 0.4rem;border:1px solid #CBD5E1;border-radius:6px;font-size:0.8rem;">
            </div>
            <div style="display:flex;align-items:center;gap:0.35rem;">
              <span style="font-size:0.72rem;color:#C62828;font-weight:700;width:54px;">Offer:</span>
              <input type="number" id="offer_${p.id}" min="0" placeholder="₹ Offer" value="${offerVal}" style="width:95px;padding:0.25rem 0.4rem;border:1px solid #FECACA;border-radius:6px;font-size:0.8rem;font-weight:700;color:#991B1B;">
            </div>
            <div style="display:flex;align-items:center;gap:0.4rem;">
              <button type="button" class="btn btn-red" style="padding:0.22rem 0.6rem;font-size:0.75rem;" onclick="saveProductRate('${p.id}')">Save Rate</button>
              ${disc > 0 ? `<span style="font-size:0.72rem;font-weight:800;color:#15803D;">${disc}% OFF</span>` : ''}
            </div>
          </div>
        </td>
        <td>${p.isActive === false ? 'Hidden' : (p.stockStatus === 'out_of_stock' ? 'Out of Stock' : 'Active')}</td>
        <td style="white-space:nowrap;">
          <button class="btn btn-outline" onclick="openRatesForProduct('${p.id}')">Brand/Size Rates</button>
          <button class="btn btn-outline" onclick="editProduct('${p.id}')">Edit</button>
          <button class="btn btn-danger" onclick="deleteProduct('${p.id}')">Delete</button>
        </td>
      </tr>
    `;
  }).join('');
}

async function saveProductRate(id) {
  const origRaw = document.getElementById(`orig_${id}`)?.value;
  const offerRaw = document.getElementById(`offer_${id}`)?.value;
  const originalPrice = origRaw === '' || origRaw === undefined ? null : Number(origRaw);
  const offerPrice = offerRaw === '' || offerRaw === undefined ? null : Number(offerRaw);

  if (originalPrice !== null && originalPrice < 0) return showAlert('Original rate cannot be negative.', 'error');
  if (offerPrice !== null && offerPrice < 0) return showAlert('Offer rate cannot be negative.', 'error');
  if (originalPrice !== null && offerPrice !== null && offerPrice > originalPrice) {
    return showAlert('Offer rate cannot be greater than Original rate.', 'error');
  }

  try {
    await apiFetch('/api/admin/products', {
      method: 'PUT',
      body: JSON.stringify({
        id,
        originalPrice,
        offerPrice,
        price: offerPrice
      })
    });
    showAlert('Rate updated! Live on customer website.');
    await loadAllAdminData();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

function openProductForm(prod = null) {
  document.getElementById('productFormCard').style.display = 'block';
  document.querySelector('[data-tab="products"]').click();
  document.getElementById('prodEditId').value = prod ? prod.id : '';
  document.getElementById('productFormTitle').textContent = prod ? `Edit Product: ${prod.name}` : 'Add New Product';
  document.getElementById('prodCategory').value = prod ? prod.category : (categories[0]?.id || 'av');
  updateSubcategoryOptions(prod ? prod.subcategory : '');
  document.getElementById('prodBrand').value = prod?.brand || '';
  document.getElementById('prodName').value = prod?.name || '';
  document.getElementById('prodOrigPrice').value = prod?.originalPrice ?? '';
  document.getElementById('prodOfferPrice').value = prod?.offerPrice ?? prod?.price ?? '';
  document.getElementById('prodStock').value = prod?.stockStatus || 'in_stock';
  document.getElementById('prodFeatured').checked = Boolean(prod?.isFeatured);
  document.getElementById('prodActive').checked = prod ? prod.isActive !== false : true;
  formImages = prod?.images?.length ? [...prod.images] : (prod?.image ? [prod.image] : []);
  renderImagePreviews();
  updateDiscountPreview();
}

function closeProductForm() {
  document.getElementById('productFormCard').style.display = 'none';
}

function updateDiscountPreview() {
  const o = Number(document.getElementById('prodOrigPrice').value);
  const p = Number(document.getElementById('prodOfferPrice').value);
  const pct = (o > 0 && p > 0 && p < o) ? Math.round(((o - p) / o) * 100) : 0;
  document.getElementById('prodDiscountPreview').value = `${pct}% OFF`;
}

function renderImagePreviews() {
  const wrap = document.getElementById('prodImagePreviews');
  wrap.innerHTML = formImages.map((src, idx) => `
    <div class="img-preview-item ${idx === 0 ? 'primary' : ''}" title="Click to set Primary">
      <img src="${src.startsWith('http') || src.startsWith('/') ? src : '../' + src}" onclick="setPrimaryImage(${idx})">
      <button type="button" onclick="removeFormImage(${idx})" style="position:absolute;top:2px;right:2px;background:#991B1B;color:#fff;border:none;border-radius:50%;width:18px;height:18px;font-size:11px;cursor:pointer;">✕</button>
    </div>
  `).join('');
}

function setPrimaryImage(idx) {
  const [picked] = formImages.splice(idx, 1);
  formImages.unshift(picked);
  renderImagePreviews();
}

function removeFormImage(idx) {
  formImages.splice(idx, 1);
  renderImagePreviews();
}

function editProduct(id) {
  const p = products.find(x => x.id === id);
  if (p) openProductForm(p);
}

async function deleteProduct(id) {
  if (!confirm('Are you sure you want to permanently delete this product?')) return;
  try {
    await apiFetch(`/api/admin/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    showAlert('Product deleted.');
    await loadAllAdminData();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

async function bulkAction(action) {
  const ids = [...document.querySelectorAll('.prod-chk:checked')].map(c => c.value);
  if (ids.length === 0) return showAlert('Select at least one product.', 'error');
  if (action === 'delete') {
    if (!confirm(`Delete ${ids.length} selected product(s)?`)) return;
    await apiFetch('/api/admin/products', { method: 'DELETE', body: JSON.stringify({ ids }) });
  } else {
    await apiFetch('/api/admin/products', { method: 'PUT', body: JSON.stringify({ bulkAction: action, ids }) });
  }
  showAlert('Bulk action completed.');
  await loadAllAdminData();
}

function renderCategoriesTable() {
  document.getElementById('adminCategoriesTable').innerHTML = `
    <table>
      <thead><tr><th>ID</th><th>Name</th><th>Subcategories</th><th>Actions</th></tr></thead>
      <tbody>
        ${categories.map(c => `
          <tr>
            <td>${c.id}</td>
            <td>${c.name}</td>
            <td>${(c.subcategories || []).join(', ')}</td>
            <td><button class="btn btn-danger" onclick="deleteCategory('${c.id}')">Delete</button></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function deleteCategory(id) {
  if (!confirm(`Delete category "${id}"?`)) return;
  try {
    await apiFetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    showAlert('Category deleted.');
    await loadAllAdminData();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

function renderPackagesTable() {
  document.getElementById('adminPackagesTable').innerHTML = `
    <table>
      <thead><tr><th>Package</th><th>Category</th><th>Offer Price</th><th>Actions</th></tr></thead>
      <tbody>
        ${packages.map(p => `
          <tr>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${p.offerPrice ? '₹' + p.offerPrice : 'Contact'}</td>
            <td><button class="btn btn-danger" onclick="deletePackage('${p.id}')">Delete</button></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function deletePackage(id) {
  if (!confirm('Delete this wedding package?')) return;
  try {
    await apiFetch(`/api/admin/wedding-packages?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    showAlert('Package deleted.');
    await loadAllAdminData();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

function populateSettingsForm() {
  document.getElementById('setBizName').value = settings.businessName || '';
  document.getElementById('setPhone').value = settings.phone || '';
  document.getElementById('setWhatsapp').value = settings.whatsapp || '';
  document.getElementById('setAddress').value = settings.address || '';
  document.getElementById('setTiming').value = settings.timing || '';
  document.getElementById('setAnnText').value = settings.announcement?.text || '';
  document.getElementById('setAbout').value = settings.aboutContent || '';
  document.getElementById('setAnnEnabled').checked = settings.announcement?.enabled !== false;
  document.getElementById('setDevVisible').checked = settings.developerCredit?.visible !== false;
}

function bindForms() {
  document.getElementById('prodCategory').addEventListener('change', () => updateSubcategoryOptions());
  document.getElementById('prodOrigPrice').addEventListener('input', updateDiscountPreview);
  document.getElementById('prodOfferPrice').addEventListener('input', updateDiscountPreview);
  document.getElementById('adminProdSearch').addEventListener('input', renderProductsTable);
  document.getElementById('adminProdCatFilter').addEventListener('change', renderProductsTable);
  document.getElementById('selectAllProds').addEventListener('change', e => {
    document.querySelectorAll('.prod-chk').forEach(c => c.checked = e.target.checked);
  });

  document.getElementById('prodImageUpload').addEventListener('change', async (e) => {
    for (const file of e.target.files) {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      try {
        const up = await apiFetch('/api/admin/upload', {
          method: 'POST',
          body: JSON.stringify({ dataUrl, filename: file.name, folder: 'products' })
        });
        formImages.push(up.url);
        renderImagePreviews();
      } catch (err) {
        showAlert(err.message, 'error');
      }
    }
  });

  document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editId = document.getElementById('prodEditId').value;
    const existingProd = editId ? products.find(p => p.id === editId) : null;
    const payload = {
      id: editId || undefined,
      sku: existingProd?.sku || '',
      category: document.getElementById('prodCategory').value,
      subcategory: document.getElementById('prodSubcategory').value,
      brand: document.getElementById('prodBrand').value.trim(),
      name: document.getElementById('prodName').value.trim(),
      modelNumber: existingProd?.modelNumber || '',
      originalPrice: document.getElementById('prodOrigPrice').value || null,
      offerPrice: document.getElementById('prodOfferPrice').value || null,
      stockStatus: document.getElementById('prodStock').value,
      shortDescription: existingProd?.shortDescription || '',
      fullDescription: existingProd?.fullDescription || '',
      specs: existingProd?.specs || {},
      images: formImages,
      image: formImages[0] || 'assets/images/siva-logo.jpg',
      isFeatured: document.getElementById('prodFeatured').checked,
      isActive: document.getElementById('prodActive').checked,
      isDraft: document.getElementById('prodStock').value === 'draft'
    };

    try {
      await apiFetch('/api/admin/products', {
        method: editId ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      showAlert('Product saved successfully!');
      closeProductForm();
      await loadAllAdminData();
    } catch (err) {
      showAlert(err.message, 'error');
    }
  });

  document.getElementById('catForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const id = document.getElementById('catId').value.trim();
      const exists = categories.some(c => c.id === id);
      await apiFetch('/api/admin/categories', {
        method: exists ? 'PUT' : 'POST',
        body: JSON.stringify({
          id,
          name: document.getElementById('catName').value.trim(),
          tamilName: document.getElementById('catTamil').value.trim(),
          subcategories: document.getElementById('catSubs').value.split(',').map(s => s.trim()).filter(Boolean)
        })
      });
      showAlert('Category saved.');
      await loadAllAdminData();
    } catch (err) {
      showAlert(err.message, 'error');
    }
  });

  document.getElementById('pkgForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/wedding-packages', {
        method: 'POST',
        body: JSON.stringify({
          id: document.getElementById('pkgId').value || undefined,
          name: document.getElementById('pkgName').value.trim(),
          tamilName: document.getElementById('pkgTamil').value.trim(),
          category: document.getElementById('pkgCategory').value.trim(),
          originalPrice: document.getElementById('pkgOrigPrice').value || null,
          offerPrice: document.getElementById('pkgOfferPrice').value || null,
          description: document.getElementById('pkgDesc').value.trim()
        })
      });
      showAlert('Wedding package saved.');
      await loadAllAdminData();
    } catch (err) {
      showAlert(err.message, 'error');
    }
  });

  document.getElementById('settingsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          settings: {
            businessName: document.getElementById('setBizName').value.trim(),
            phone: document.getElementById('setPhone').value.trim(),
            whatsapp: document.getElementById('setWhatsapp').value.trim(),
            address: document.getElementById('setAddress').value.trim(),
            timing: document.getElementById('setTiming').value.trim(),
            aboutContent: document.getElementById('setAbout').value.trim(),
            announcement: {
              ...(settings.announcement || {}),
              enabled: document.getElementById('setAnnEnabled').checked,
              text: document.getElementById('setAnnText').value.trim()
            },
            developerCredit: {
              ...(settings.developerCredit || {}),
              visible: document.getElementById('setDevVisible').checked
            }
          }
        })
      });
      showAlert('Settings saved!');
      await loadAllAdminData();
    } catch (err) {
      showAlert(err.message, 'error');
    }
  });
}

async function exportBackup() {
  try {
    const data = await apiFetch('/api/admin/backup');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `siva-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

async function restoreBackup() {
  const file = document.getElementById('restoreFile').files[0];
  if (!file) return showAlert('Choose a JSON backup file first.', 'error');
  try {
    const json = JSON.parse(await file.text());
    await apiFetch('/api/admin/backup', { method: 'POST', body: JSON.stringify(json) });
    showAlert('Backup restored!');
    await loadAllAdminData();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

async function logoutAdmin() {
  await fetch('/api/admin/logout', { method: 'POST' });
  window.location.href = '/siva.html';
}

const BRAND_RATE_CATALOG = {
  'real-av-tvs': {
    label: 'LED & Smart TVs',
    items: [
      { brand: 'Samsung', options: ['32"', '43"', '50"', '55"', '65"', '75"', '85"'] },
      { brand: 'LG', options: ['32"', '43"', '50"', '55"', '65"', '75"', '77"', '83"'] },
      { brand: 'Sony', options: ['32"', '43"', '50"', '55"', '65"', '75"', '85"'] },
      { brand: 'Xiaomi (Mi)', options: ['32"', '40"', '43"', '50"', '55"', '65"'] },
      { brand: 'TCL', options: ['32"', '40"', '43"', '50"', '55"', '65"', '75"', '85"', '98"'] },
      { brand: 'Hisense', options: ['32"', '43"', '50"', '55"', '65"', '75"', '85"'] },
      { brand: 'Panasonic', options: ['32"', '43"', '50"', '55"', '65"'] },
      { brand: 'Haier', options: ['32"', '43"', '50"', '55"', '65"', '75"', '98"'] },
      { brand: 'Acer', options: ['32"', '40"', '43"', '50"', '55"', '65"'] },
      { brand: 'Onida', options: ['32"', '43"', '50"', '55"', '65"'] },
      { brand: 'Lloyd', options: ['32"', '43"', '50"', '55"', '65"'] },
      { brand: 'BPL', options: ['32"', '43"', '50"', '55"', '65"'] },
      { brand: 'iFFALCON', options: ['32"', '43"', '50"', '55"', '65"', '75"'] }
    ]
  },
  'real-fridges': {
    label: 'Single & Double Door Refrigerators',
    items: [
      'LG', 'Samsung', 'Whirlpool', 'Godrej', 'Haier', 'Panasonic', 'Lloyd', 'Voltas Beko', 'IFB', 'Onida'
    ].map(b => ({ brand: b, options: ['Single Door', 'Double Door'] })).concat([{ brand: 'Bosch', options: ['Double Door'] }])
  },
  'real-ac': {
    label: 'Air Conditioners',
    items: [
      { brand: 'Panasonic', options: ['1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'LG', options: ['1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'Whirlpool', options: ['1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'Blue Star', options: ['0.8 Ton', '1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'Daikin', options: ['0.8 Ton', '1 Ton', '1.5 Ton', '1.8 Ton', '2 Ton'] },
      { brand: 'IFB', options: ['1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'Samsung', options: ['1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'Voltas', options: ['0.8 Ton', '1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'Carrier', options: ['1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'Godrej', options: ['1 Ton', '1.5 Ton', '2 Ton'] },
      { brand: 'Haier', options: ['1 Ton', '1.5 Ton', '2 Ton'] }
    ]
  },
  'real-mixers': {
    label: 'Mixer Grinders',
    items: [
      { brand: 'Preethi', options: ['500W', '750W'] },
      { brand: 'Sujata', options: ['900W'] },
      { brand: 'Butterfly', options: ['500W', '750W'] },
      { brand: 'Prestige', options: ['500W', '750W'] },
      { brand: 'Philips', options: ['500W', '750W', '1000W'] },
      { brand: 'Bajaj', options: ['500W', '750W'] },
      { brand: 'Bosch', options: ['500W', '750W', '1000W'] },
      { brand: 'Panasonic', options: ['550W', '750W'] },
      { brand: 'Havells', options: ['500W', '750W'] },
      { brand: 'Usha', options: ['500W', '750W'] },
      { brand: 'Vidiem', options: ['550W', '750W', '1000W'] },
      { brand: 'Pigeon', options: ['500W', '750W'] },
      { brand: 'Crompton', options: ['500W', '750W'] },
      { brand: 'Orient Electric', options: ['500W', '750W'] },
      { brand: 'Sowbaghya', options: ['500W', '750W'] }
    ]
  },
  'real-gas-stoves': {
    label: 'Gas Stoves – 2, 3 & 4 Burner',
    items: ['Preethi', 'Butterfly', 'Prestige', 'Pigeon', 'Vidiem', 'Sunflame', 'Faber', 'Sowbaghya', 'Usha', 'Bajaj']
      .map(b => ({ brand: b, options: ['2 Burner', '3 Burner', '4 Burner'] }))
  },
  'real-washers': {
    label: 'Washing Machines',
    items: [
      { brand: 'IFB', options: ['6 kg', '6.5 kg', '7 kg', '8 kg', '9 kg', '10 kg'] },
      { brand: 'Samsung', options: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg', '12 kg'] },
      { brand: 'Whirlpool', options: ['6 kg', '7 kg', '7.5 kg', '8 kg', '9 kg', '10 kg'] },
      { brand: 'Haier', options: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg', '12 kg'] },
      { brand: 'LG', options: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg', '12 kg'] },
      { brand: 'Bosch', options: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg'] },
      { brand: 'Godrej', options: ['6 kg', '6.5 kg', '7 kg', '8 kg', '9 kg'] },
      { brand: 'Panasonic', options: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg'] },
      { brand: 'Voltas Beko', options: ['6 kg', '7 kg', '8 kg', '9 kg'] },
      { brand: 'Onida', options: ['6 kg', '7 kg', '8 kg', '9 kg'] },
      { brand: 'Acer', options: ['6 kg', '7 kg', '8 kg'] },
      { brand: 'BPL', options: ['6 kg', '7 kg', '8 kg'] }
    ]
  },
  'real-cookers': {
    label: 'Pressure Cookers',
    items: [
      { brand: 'Prestige', options: ['1.5L', '2L', '3L', '5L', '7.5L', '10L', '12L'] },
      { brand: 'Hawkins', options: ['1.5L', '2L', '3L', '5L', '7.5L', '10L', '12L'] },
      { brand: 'Butterfly', options: ['1.5L', '2L', '3L', '5L', '7.5L', '10L'] },
      { brand: 'Pigeon', options: ['1.5L', '2L', '3L', '5L', '7.5L', '10L', '12L'] },
      { brand: 'Preethi', options: ['2L', '3L', '5L'] },
      { brand: 'Vinod', options: ['1.5L', '2L', '3L', '5L', '7.5L', '10L'] },
      { brand: 'United', options: ['1.5L', '2L', '3L', '5L', '7.5L', '10L', '12L'] },
      { brand: 'Premier', options: ['1.5L', '2L', '3L', '5L', '7.5L', '10L'] },
      { brand: 'Sowbaghya', options: ['2L', '3L', '5L', '7.5L', '10L'] },
      { brand: 'Vidiem', options: ['2L', '3L', '5L'] }
    ]
  },
  'real-wet-grinders': {
    label: 'Wet Grinders',
    items: [
      { brand: 'Usha', options: ['2L'] },
      { brand: 'Cello', options: ['2L'] },
      { brand: 'Butterfly', options: ['1.5L', '2L'] },
      { brand: 'Elgi Ultra', options: ['1.25L', '2L', '2.5L'] },
      { brand: 'Premier', options: ['1.5L', '2L'] },
      { brand: 'Sowbaghya', options: ['2L', '3L', '5L'] },
      { brand: 'Preethi', options: ['2L'] },
      { brand: 'Prestige', options: ['2L'] },
      { brand: 'Vidiem', options: ['2L'] },
      { brand: 'Pigeon', options: ['2L'] },
      { brand: 'Panasonic', options: ['2L'] },
      { brand: 'Lakshmi', options: ['2L', '3L', '5L', '10L'] },
      { brand: 'Crompton', options: ['2L'] }
    ]
  },
  'real-commercial-grinders': {
    label: 'Commercial Wet Grinders',
    items: [
      { brand: 'Butterfly', options: ['3L', '5L', '10L', '20L'] },
      { brand: 'Sowbaghya', options: ['3L', '5L', '10L', '15L', '20L'] },
      { brand: 'Lakshmi', options: ['3L', '5L', '10L', '15L', '20L'] }
    ]
  },
  'real-coolers': {
    label: 'Air Coolers',
    items: [
      { brand: 'Crompton', options: ['20L', '40L', '65L', '85L', '100L'] },
      { brand: 'Havells', options: ['20L', '40L', '70L', '90L'] },
      { brand: 'Voltas', options: ['15L', '35L', '54L', '70L', '90L'] },
      { brand: 'Usha', options: ['20L', '45L', '70L', '100L'] },
      { brand: 'Blue Star', options: ['20L', '45L', '70L', '90L'] },
      { brand: 'Cello', options: ['15L', '40L', '65L', '100L'] },
      { brand: 'V-Guard', options: ['20L', '45L', '65L', '85L'] },
      { brand: 'Lloyd', options: ['20L', '45L', '70L', '100L'] }
    ]
  },
  'real-fans': {
    label: 'Pedestal & Table Fans',
    items: [
      { brand: 'Usha', options: ['300mm', '400mm', '450mm'] },
      { brand: 'Bajaj', options: ['300mm', '400mm', '450mm'] },
      { brand: 'Crompton', options: ['300mm', '400mm', '450mm'] },
      { brand: 'Havells', options: ['300mm', '400mm', '450mm'] },
      { brand: 'Orient Electric', options: ['300mm', '400mm', '450mm'] },
      { brand: 'V-Guard', options: ['400mm', '450mm'] },
      { brand: 'Atomberg', options: ['400mm'] },
      { brand: 'Panasonic', options: ['300mm', '400mm'] }
    ]
  },
  'real-ceiling-fans': {
    label: 'Ceiling Fans',
    items: [
      { brand: 'Crompton', options: ['Conventional', 'BLDC'] },
      { brand: 'Usha', options: ['Conventional', 'BLDC'] },
      { brand: 'Havells', options: ['Conventional', 'BLDC'] },
      { brand: 'Bajaj', options: ['Conventional', 'BLDC'] },
      { brand: 'Orient Electric', options: ['Conventional', 'BLDC'] },
      { brand: 'Atomberg', options: ['BLDC'] },
      { brand: 'V-Guard', options: ['Conventional', 'BLDC'] },
      { brand: 'Superfan', options: ['BLDC'] },
      { brand: 'Polycab', options: ['Conventional', 'BLDC'] },
      { brand: 'Luminous', options: ['Conventional', 'BLDC'] },
      { brand: 'Panasonic', options: ['Conventional', 'BLDC'] }
    ]
  },
  'real-microwaves': {
    label: 'Microwave Ovens',
    items: [
      { brand: 'LG', options: ['20L', '21L', '28L', '32L'] },
      { brand: 'Samsung', options: ['20L', '23L', '28L', '32L'] },
      { brand: 'IFB', options: ['20L', '23L', '25L', '30L'] },
      { brand: 'Panasonic', options: ['20L', '23L', '27L', '30L'] },
      { brand: 'Godrej', options: ['19L', '20L', '23L', '30L'] },
      { brand: 'Whirlpool', options: ['20L', '25L', '30L'] },
      { brand: 'Haier', options: ['20L', '23L', '28L'] },
      { brand: 'Bajaj', options: ['17L', '20L', '25L'] }
    ]
  },
  'real-water-heaters': {
    label: 'Water Heaters',
    items: ['Racold', 'V-Guard', 'Havells'].map(b => ({ brand: b, options: ['Default'] }))
  },
  'real-iron-boxes': {
    label: 'Iron Boxes',
    items: ['Philips', 'Bajaj', 'Usha'].map(b => ({ brand: b, options: ['Default'] }))
  },
  'real-ro-systems': {
    label: 'RO Water Purifiers',
    items: ['KENT', 'Aquaguard', 'Pureit'].map(b => ({ brand: b, options: ['Default'] }))
  },
  'real-paathiram': {
    label: 'Vessels & Kitchenware',
    items: [
      'Stainless Steel Vessels', 'Aluminium Vessels', 'Brass & Copper Vessels',
      'Non-Stick Cookware', 'Cast Iron & Iron Cookware', 'Kitchen Storage & Containers',
      'Kitchen Tools & Accessories', 'Dinner Sets & Serveware', 'Commercial Kitchen Vessels'
    ].map(b => ({ brand: b, options: ['Default'] }))
  },
  'real-furniture': {
    label: 'Furniture',
    items: [
      '1. Sofa Sets', '2. Cots & Beds', '3. Mattresses', '4. Dining Tables',
      '5. Wardrobes & Bero', '6. Chairs', '7. Tables & Study Desks', '8. Dressing Tables',
      '9. TV Units & Showcases', '10. Plastic Furniture', '11. Office & Commercial Furniture',
      '12. Storage & Home Furniture', '13. Baby & Kids Furniture'
    ].map(b => ({ brand: b, options: ['Default'] }))
  }
};

let rateControlsBound = false;

function initBrandRateControls() {
  const prodSel = document.getElementById('rateProdSelect');
  if (!prodSel) return;
  const currentVal = prodSel.value;
  prodSel.innerHTML = Object.entries(BRAND_RATE_CATALOG)
    .map(([id, cfg]) => `<option value="${id}">${cfg.label}</option>`)
    .join('');
  if (currentVal && BRAND_RATE_CATALOG[currentVal]) prodSel.value = currentVal;

  if (!rateControlsBound) {
    rateControlsBound = true;
    prodSel.addEventListener('change', () => {
      updateRateBrands();
      renderBrandRatesTable();
    });
    document.getElementById('rateBrandSelect')?.addEventListener('change', updateRateSizes);
    document.getElementById('rateSizeSelect')?.addEventListener('change', syncRateInputs);
  }
  updateRateBrands();
  renderBrandRatesTable();
}

function openRatesForProduct(productId) {
  document.querySelector('[data-tab="rates"]')?.click();
  const prodSel = document.getElementById('rateProdSelect');
  if (prodSel && BRAND_RATE_CATALOG[productId]) {
    prodSel.value = productId;
    updateRateBrands();
    renderBrandRatesTable();
  }
}

function updateRateBrands() {
  const prodId = document.getElementById('rateProdSelect')?.value;
  const brandSel = document.getElementById('rateBrandSelect');
  if (!prodId || !brandSel || !BRAND_RATE_CATALOG[prodId]) return;
  const items = BRAND_RATE_CATALOG[prodId].items;
  brandSel.innerHTML = items.map(it => `<option value="${it.brand}">${it.brand}</option>`).join('');
  updateRateSizes();
}

function updateRateSizes() {
  const prodId = document.getElementById('rateProdSelect')?.value;
  const brand = document.getElementById('rateBrandSelect')?.value;
  const sizeSel = document.getElementById('rateSizeSelect');
  if (!prodId || !brand || !sizeSel || !BRAND_RATE_CATALOG[prodId]) return;
  const entry = BRAND_RATE_CATALOG[prodId].items.find(it => it.brand === brand);
  const opts = entry ? entry.options : ['Default'];
  const allOpts = opts.includes('Default') ? opts : [...opts, 'Default'];
  sizeSel.innerHTML = allOpts.map(o => `<option value="${o}">${o === 'Default' ? 'Default (All Sizes)' : o}</option>`).join('');
  syncRateInputs();
}

function syncRateInputs() {
  const prodId = document.getElementById('rateProdSelect')?.value;
  const brand = document.getElementById('rateBrandSelect')?.value;
  const size = document.getElementById('rateSizeSelect')?.value;
  const key = `${prodId}::${brand}::${size}`;
  const rate = (settings.brandRates && settings.brandRates[key]) || {};
  document.getElementById('rateOrigInput').value = rate.originalPrice ?? '';
  document.getElementById('rateOfferInput').value = rate.offerPrice ?? '';
}

async function persistBrandRates(nextRates, msgText = 'Brand & Size rate saved! Live on customer website.') {
  await apiFetch('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify({ settings: { brandRates: nextRates } })
  });
  settings.brandRates = nextRates;
  showAlert(msgText);
  renderBrandRatesTable();
  syncRateInputs();
}

async function saveSelectedBrandRate() {
  const prodId = document.getElementById('rateProdSelect')?.value;
  const brand = document.getElementById('rateBrandSelect')?.value;
  const size = document.getElementById('rateSizeSelect')?.value;
  const origRaw = document.getElementById('rateOrigInput')?.value;
  const offerRaw = document.getElementById('rateOfferInput')?.value;
  const orig = origRaw === '' ? null : Number(origRaw);
  const offer = offerRaw === '' ? null : Number(offerRaw);

  if (orig === null && offer === null) return showAlert('Enter Original Rate or Offer Rate.', 'error');
  if ((orig !== null && orig < 0) || (offer !== null && offer < 0)) return showAlert('Rates cannot be negative.', 'error');
  if (orig !== null && offer !== null && offer > orig) return showAlert('Offer Rate cannot exceed Original Rate.', 'error');

  const nextRates = { ...(settings.brandRates || {}) };
  nextRates[`${prodId}::${brand}::${size}`] = { originalPrice: orig, offerPrice: offer };
  try {
    await persistBrandRates(nextRates);
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

async function clearSelectedBrandRate() {
  const prodId = document.getElementById('rateProdSelect')?.value;
  const brand = document.getElementById('rateBrandSelect')?.value;
  const size = document.getElementById('rateSizeSelect')?.value;
  const key = `${prodId}::${brand}::${size}`;
  const nextRates = { ...(settings.brandRates || {}) };
  delete nextRates[key];
  try {
    await persistBrandRates(nextRates, 'Rate cleared.');
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

function renderBrandRatesTable() {
  const tbody = document.getElementById('adminRatesBody');
  const prodId = document.getElementById('rateProdSelect')?.value;
  if (!tbody || !prodId || !BRAND_RATE_CATALOG[prodId]) return;
  const rates = settings.brandRates || {};
  const entries = Object.entries(rates).filter(([k]) => k.startsWith(`${prodId}::`));

  if (entries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#64748B;padding:1.25rem;">No brand/size rates set yet for ${BRAND_RATE_CATALOG[prodId].label}. Select a Brand &amp; Size above and click Save Rate.</td></tr>`;
    return;
  }

  tbody.innerHTML = entries.map(([key, val]) => {
    const [, brand, size] = key.split('::');
    const orig = val.originalPrice !== null && val.originalPrice !== undefined ? `₹${Number(val.originalPrice).toLocaleString('en-IN')}` : '—';
    const offer = val.offerPrice !== null && val.offerPrice !== undefined ? `₹${Number(val.offerPrice).toLocaleString('en-IN')}` : '—';
    return `
      <tr>
        <td><strong>${brand}</strong></td>
        <td>${size === 'Default' ? 'Default (All Sizes)' : size}</td>
        <td style="text-decoration:line-through;color:#64748B;">${orig}</td>
        <td style="color:#C62828;font-weight:800;">${offer}</td>
        <td>
          <button type="button" class="btn btn-outline" onclick="pickRateEntry('${key.replace(/'/g, "\\'")}')">Edit</button>
          <button type="button" class="btn btn-danger" onclick="deleteBrandRateKey('${key.replace(/'/g, "\\'")}')">Remove</button>
        </td>
      </tr>
    `;
  }).join('');
}

function pickRateEntry(key) {
  const [prodId, brand, size] = key.split('::');
  document.getElementById('rateProdSelect').value = prodId;
  updateRateBrands();
  document.getElementById('rateBrandSelect').value = brand;
  updateRateSizes();
  document.getElementById('rateSizeSelect').value = size;
  syncRateInputs();
}

async function deleteBrandRateKey(key) {
  const nextRates = { ...(settings.brandRates || {}) };
  delete nextRates[key];
  try {
    await persistBrandRates(nextRates, 'Rate removed.');
  } catch (err) {
    showAlert(err.message, 'error');
  }
}
