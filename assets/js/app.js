/**
 * Siva Electronics & Home Appliances - Aranthangi (ATG)
 * Production Storefront Application (Vanilla ES6+)
 * Real-time API sync with visibility-aware polling (12s) + WhatsApp Enquiry System
 */

const ENQUIRY_STORAGE_KEY = 'siva_enquiry_list_v2';
const DEFAULT_POLL_MS = 60000;

const state = {
  products: [],
  categories: [],
  weddingPackages: [],
  settings: {},
  gallery: [],
  dataVersion: null,
  activeCategory: 'all',
  activeSubcategory: 'all',
  activeBrand: 'all',
  searchQuery: '',
  minPrice: '',
  maxPrice: '',
  offersOnly: false,
  availability: 'all',
  sortBy: 'featured',
  pageSize: 24,
  visibleCount: 24,
  gallerySection: 'All',
  lightboxIndex: 0,
  heroIndex: 0,
  heroTimer: null,
  enquiryList: [],
  pollTimer: null
};

document.addEventListener('DOMContentLoaded', async () => {
  loadEnquiryList();
  bindStaticEvents();
  await fetchCatalog(true);
  startPolling();
  startHeroCarousel();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopPolling();
      stopHeroCarousel();
    } else {
      fetchCatalog(false);
      startPolling();
      startHeroCarousel();
    }
  });
});

function startPolling() {
  stopPolling();
  const interval = Number(state.settings?.pollingIntervalMs) || DEFAULT_POLL_MS;
  state.pollTimer = setInterval(() => {
    if (!document.hidden) fetchCatalog(false);
  }, interval);
}

function stopPolling() {
  if (state.pollTimer) {
    clearInterval(state.pollTimer);
    state.pollTimer = null;
  }
}

async function fetchCatalog(isInitial = false) {
  try {
    const res = await fetch(`/api/public/catalog?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Catalog load failed');

    const changed = state.dataVersion !== data.updatedAt;
    state.products = Array.isArray(data.products) ? data.products : [];
    state.categories = Array.isArray(data.categories) ? data.categories : [];
    state.weddingPackages = Array.isArray(data.weddingPackages) ? data.weddingPackages : [];
    state.settings = data.settings || {};
    state.gallery = Array.isArray(data.gallery) ? data.gallery : [];
    state.dataVersion = data.updatedAt;

    if (isInitial || changed) {
      renderAll();
    }
  } catch {
    if (isInitial && Array.isArray(window.PRODUCTS_DATA)) {
      state.products = window.PRODUCTS_DATA;
      renderAll();
    }
  }
}

function renderAll() {
  applySettingsToDom();
  renderHeroCarousel();
  renderCategories();
  renderWeddingPackages();
  populateFilterOptions();
  renderProducts();
  renderBrands();
  renderGallery();
  renderEnquiryDrawer();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatCurrency(amount) {
  if (amount === null || amount === undefined || amount === '' || Number.isNaN(Number(amount))) {
    return null;
  }
  return '₹' + Number(amount).toLocaleString('en-IN');
}

function calcDiscount(originalPrice, offerPrice) {
  const o = Number(originalPrice);
  const p = Number(offerPrice);
  if (!o || !p || o <= 0 || p >= o) return 0;
  return Math.round(((o - p) / o) * 100);
}

function getWhatsappNumber() {
  return (state.settings?.whatsapp || '919787899799').replace(/[^0-9]/g, '');
}

function buildProductWhatsappUrl(product, qty = 1, includeTamil = false) {
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const catObj = state.categories.find(c => c.id === product.category);
  const catName = catObj ? catObj.name : product.category;
  const orig = formatCurrency(product.originalPrice);
  const offer = formatCurrency(product.offerPrice ?? product.price);
  const productUrl = `${window.location.origin}/product.html?id=${encodeURIComponent(product.id)}`;

  const lines = [
    `Hello ${biz},`,
    '',
    'I am interested in the following product:',
    '',
    `Product: ${product.name}`
  ];
  if (product.id) lines.push(`Product ID: ${product.id}`);
  if (product.brand) lines.push(`Brand: ${product.brand}`);
  if (catName) lines.push(`Category: ${catName}`);
  if (orig) lines.push(`Original Price: ${orig}`);
  if (offer) lines.push(`Offer Price: ${offer}`);
  lines.push(`Quantity: ${qty}`);
  lines.push(`Product Link: ${productUrl}`);
  lines.push('');
  lines.push('Please confirm availability and further details.');
  if (includeTamil) {
    lines.push('(தயவுசெய்து இந்த பொருளின் இருப்பு மற்றும் விவரங்களை தெரிவிக்கவும்.)');
  }
  lines.push('');
  lines.push('Thank you.');

  return `https://wa.me/${getWhatsappNumber()}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function applySettingsToDom() {
  const s = state.settings || {};
  const bar = document.getElementById('topAnnouncementBar');
  if (bar && s.announcement) {
    bar.style.display = s.announcement.enabled === false ? 'none' : '';
    const tagEl = document.getElementById('announcementTag');
    const txtEl = document.getElementById('announcementText');
    if (tagEl) tagEl.textContent = s.announcement.tag || 'WEDDING SPECIAL';
    if (txtEl) txtEl.textContent = s.announcement.text || 'திருமண சீர்வரிசை பொருட்கள் அனைத்தும் ஒரே இடத்தில்!';
  }

  const phone = s.phone || '+91 97878 99799';
  const altPhone = s.altPhone || '';
  const waNum = getWhatsappNumber();
  const waBase = `https://wa.me/${waNum}?text=${encodeURIComponent(`Hello ${s.businessName || 'Siva Electronics'}, I would like to enquire about your showroom products.`)}`;

  document.querySelectorAll('[data-bind="businessName"]').forEach(el => {
    el.textContent = s.businessName || 'Siva Electronics & Home Appliances';
  });
  document.querySelectorAll('[data-bind="address"]').forEach(el => {
    el.textContent = s.address || '';
  });
  document.querySelectorAll('[data-bind="timing"]').forEach(el => {
    el.textContent = s.timing || '';
  });
  document.querySelectorAll('[data-bind="aboutContent"]').forEach(el => {
    el.textContent = s.aboutContent || '';
  });
  document.querySelectorAll('[data-bind="phoneDisplay"]').forEach(el => {
    el.textContent = `${phone}${altPhone ? ' / ' + altPhone : ''}`;
  });
  document.querySelectorAll('[data-bind="phoneHref"]').forEach(el => {
    el.href = `tel:${phone.replace(/\s+/g, '')}`;
  });
  document.querySelectorAll('[data-bind="waHref"]').forEach(el => {
    el.href = waBase;
  });
  document.querySelectorAll('[data-bind="logoSrc"]').forEach(el => {
    if (s.logo) el.src = s.logo;
  });

  const devEl = document.getElementById('developerCredit');
  if (devEl && s.developerCredit) {
    devEl.style.display = s.developerCredit.visible === false ? 'none' : '';
    const link = devEl.querySelector('a');
    if (link) {
      link.textContent = (s.developerCredit.text && s.developerCredit.text !== 'Developed by ATG Techz')
        ? s.developerCredit.text
        : 'Designed & Developed by ATG techZ';
      link.href = s.developerCredit.url || 'https://atgtechz.com/';
    }
  }

  const yearEl = document.getElementById('dynamicYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function renderHeroCarousel() {
  const banners = (state.settings?.heroBanners || []).filter(b => b.active !== false);
  const count = Math.max(1, banners.length);
  const idx = state.heroIndex % count;
  const active = banners[idx] || {
    image: 'assets/images/showroom/showroom-exterior.jpg',
    badge: 'Siva TV Showroom • Electronics & Furniture',
    title: 'Welcome to Siva Electronics & Home Appliances — Aranthangi!',
    subtitle: '4K Smart TVs, Refrigerators, Washing Machines, Pure Teak Furniture & Traditional Paathiram.'
  };

  const imgEl = document.getElementById('heroBannerImg');
  const badgeEl = document.getElementById('heroBadge');
  const titleEl = document.getElementById('heroTitle');
  const subEl = document.getElementById('heroSubtitle');
  const dotsEl = document.getElementById('heroCarouselDots');

  const src = active.image || 'assets/images/showroom/siva-welcome-banner.jpg';
  if (imgEl) imgEl.src = src;
  if (badgeEl) badgeEl.textContent = `⭐ ${active.badge || "Aranthangi's Trusted Showroom"}`;
  if (titleEl) titleEl.textContent = active.title || '';
  if (subEl) subEl.textContent = active.subtitle || '';

  if (dotsEl) {
    dotsEl.innerHTML = banners.length > 1
      ? banners.map((_, i) => `<button type="button" class="hero-dot ${i === idx ? 'active' : ''}" onclick="setHeroSlide(${i})" aria-label="Slide ${i + 1}"></button>`).join('')
      : '';
  }
}

function setHeroSlide(index) {
  state.heroIndex = index;
  renderHeroCarousel();
  startHeroCarousel();
}

function startHeroCarousel() {
  stopHeroCarousel();
  state.heroTimer = setInterval(() => {
    const banners = (state.settings?.heroBanners || []).filter(b => b.active !== false);
    if (banners.length > 1 && !document.hidden) {
      state.heroIndex = (state.heroIndex + 1) % banners.length;
      renderHeroCarousel();
    }
  }, 4000);
}

function stopHeroCarousel() {
  if (state.heroTimer) {
    clearInterval(state.heroTimer);
    state.heroTimer = null;
  }
}

function renderCategories() {
  const navList = document.getElementById('navCatList');
  const cardsGrid = document.getElementById('categoryCardsGrid');

  if (navList) {
    const pills = [
      `<li><button class="nav-cat-btn ${state.activeCategory === 'all' ? 'active' : ''}" data-category="all">All Products</button></li>`
    ].concat(
      state.categories.map(c => `
        <li>
          <button class="nav-cat-btn ${state.activeCategory === c.id ? 'active' : ''}" data-category="${escapeHtml(c.id)}">
            ${escapeHtml(c.icon || '')} ${escapeHtml(c.name)}
          </button>
        </li>
      `)
    );
    navList.innerHTML = pills.join('');
    navList.querySelectorAll('.nav-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => filterByCategory(btn.dataset.category));
    });
  }

  if (cardsGrid) {
    cardsGrid.innerHTML = state.categories.map(c => `
      <button type="button" class="cat-showcase-card ${state.activeCategory === c.id ? 'active' : ''}" onclick="filterByCategory('${escapeHtml(c.id)}')">
        <img src="${escapeHtml(c.image || 'assets/images/siva-banner.jpg')}" alt="${escapeHtml(c.name)}" loading="lazy" onerror="this.src='assets/images/siva-logo.jpg'">
        <div class="cat-showcase-info">
          <div class="cat-showcase-title">${escapeHtml(c.icon || '')} ${escapeHtml(c.name)}</div>
          <div class="cat-showcase-tamil">${escapeHtml(c.tamilName || '')}</div>
        </div>
      </button>
    `).join('');
  }
}

function renderWeddingPackages() {
  const grid = document.getElementById('weddingPackagesGrid');
  if (!grid) return;

  if (state.weddingPackages.length === 0) {
    grid.innerHTML = '<p style="text-align:center;color:#475569;grid-column:1/-1;">Custom Wedding Seervarisai packages are available at our Aranthangi showroom. Contact us on WhatsApp for custom combos.</p>';
    return;
  }

  const waNum = getWhatsappNumber();
  grid.innerHTML = state.weddingPackages.map(pkg => {
    const orig = formatCurrency(pkg.originalPrice);
    const offer = formatCurrency(pkg.offerPrice);
    const disc = calcDiscount(pkg.originalPrice, pkg.offerPrice);
    const img = (pkg.images && pkg.images[0]) || 'assets/images/siva-banner.jpg';
    const msg = `Hello ${state.settings?.businessName || 'Siva Electronics'},\n\nI am interested in the Wedding Seer Varisai Package:\nPackage: ${pkg.name}\nCategory: ${pkg.category || 'Wedding Seer Varisai'}\n${offer ? `Offer Price: ${offer}\n` : ''}Please share full package details and availability.`;
    const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;

    return `
      <article class="wedding-pkg-card">
        <img src="${escapeHtml(img)}" alt="${escapeHtml(pkg.name)}" class="wedding-pkg-img" loading="lazy" onerror="this.src='assets/images/siva-banner.jpg'">
        <div class="wedding-pkg-body">
          <span class="wedding-pkg-cat">${escapeHtml(pkg.category || 'Wedding Package')}</span>
          <h3 class="wedding-pkg-title">${escapeHtml(pkg.name)}</h3>
          ${pkg.tamilName ? `<div class="wedding-pkg-tamil">${escapeHtml(pkg.tamilName)}</div>` : ''}
          <p class="wedding-pkg-desc">${escapeHtml(pkg.description || '')}</p>
          <div style="margin: 0.35rem 0;">
            ${offer ? `
              <span style="font-size:1.15rem;font-weight:900;color:#C62828;">${offer}</span>
              ${orig ? `<span style="text-decoration:line-through;color:#64748B;font-size:0.85rem;margin-left:0.4rem;">${orig}</span>` : ''}
              ${disc > 0 ? `<span style="background:#FEF3C7;color:#991B1B;font-size:0.75rem;font-weight:800;padding:0.15rem 0.45rem;border-radius:999px;margin-left:0.4rem;">${disc}% OFF</span>` : ''}
            ` : '<span style="font-weight:800;color:#991B1B;">Contact for Package Price</span>'}
          </div>
          <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;">
            💬 Enquire Wedding Package on WhatsApp
          </a>
        </div>
      </article>
    `;
  }).join('');
}

function populateFilterOptions() {
  const catSel = document.getElementById('filterCategory');
  const subSel = document.getElementById('filterSubcategory');
  const brandSel = document.getElementById('filterBrand');

  if (catSel) {
    catSel.innerHTML = `<option value="all">All Categories</option>` +
      state.categories.map(c => `<option value="${escapeHtml(c.id)}" ${state.activeCategory === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
  }

  if (subSel) {
    const selectedCat = state.categories.find(c => c.id === state.activeCategory);
    const subs = selectedCat
      ? selectedCat.subcategories || []
      : [...new Set(state.products.map(p => p.subcategory).filter(Boolean))];
    subSel.innerHTML = `<option value="all">All Subcategories</option>` +
      subs.map(s => `<option value="${escapeHtml(s)}" ${state.activeSubcategory === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('');
  }

  if (brandSel) {
    const brands = [...new Set(state.products.map(p => p.brand).filter(Boolean))].sort();
    brandSel.innerHTML = `<option value="all">All Brands</option>` +
      brands.map(b => `<option value="${escapeHtml(b)}" ${state.activeBrand === b ? 'selected' : ''}>${escapeHtml(b)}</option>`).join('');
  }
}

function productHasBrandRateOffer(productId) {
  const rates = state.settings?.brandRates;
  if (!rates || typeof rates !== 'object') return false;
  return Object.entries(rates).some(([k, v]) => {
    if (!k.startsWith(`${productId}::`)) return false;
    return calcDiscount(v?.originalPrice, v?.offerPrice) > 0;
  });
}

function getFilteredProducts() {
  let list = state.products.filter(p => {
    if (state.activeCategory !== 'all') {
      if (state.activeCategory === 'appliances') {
        if (!['appliances', 'av', 'kitchen'].includes(p.category)) return false;
      } else if (p.category !== state.activeCategory) {
        return false;
      }
    }
    if (state.activeSubcategory !== 'all' && p.subcategory !== state.activeSubcategory) return false;
    if (state.activeBrand !== 'all' && p.brand !== state.activeBrand) return false;

    const effPrice = Number(p.offerPrice ?? p.price);
    if (state.minPrice !== '' && (!effPrice || effPrice < Number(state.minPrice))) return false;
    if (state.maxPrice !== '' && (!effPrice || effPrice > Number(state.maxPrice))) return false;

    if (state.offersOnly && calcDiscount(p.originalPrice, p.offerPrice ?? p.price) <= 0 && !productHasBrandRateOffer(p.id)) return false;

    if (state.availability === 'in_stock' && p.stockStatus === 'out_of_stock') return false;
    if (state.availability === 'out_of_stock' && p.stockStatus !== 'out_of_stock') return false;

    if (state.searchQuery.trim() !== '') {
      const q = state.searchQuery.toLowerCase();
      const hay = `${p.name} ${p.subName || ''} ${p.brand || ''} ${p.modelNumber || ''} ${p.subcategory || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sortBy === 'price-low') {
    list.sort((a, b) => (Number(a.offerPrice ?? a.price) || 9e9) - (Number(b.offerPrice ?? b.price) || 9e9));
  } else if (state.sortBy === 'price-high') {
    list.sort((a, b) => (Number(b.offerPrice ?? b.price) || 0) - (Number(a.offerPrice ?? a.price) || 0));
  } else if (state.sortBy === 'newest') {
    list.sort((a, b) => new Date(b.createdAt || b.updatedAt || 0) - new Date(a.createdAt || a.updatedAt || 0));
  } else {
    list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  }
  return list;
}

function renderProducts() {
  const container = document.getElementById('productsGrid');
  const countEl = document.getElementById('catalogResultCount');
  const pagEl = document.getElementById('catalogPagination');
  if (!container) return;

  const filtered = getFilteredProducts();
  if (countEl) countEl.textContent = `${filtered.length} product(s) found`;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;background:#fff;border-radius:14px;border:1px solid #e2e8f0;">
        <div style="font-size:2.5rem;margin-bottom:0.5rem;">🔍</div>
        <h4 style="font-size:1.15rem;font-weight:800;color:#111827;">No matching products found</h4>
        <p style="font-size:0.88rem;color:#475569;margin-top:0.25rem;">Try adjusting your category, brand, price range, or search keywords.</p>
        <button onclick="resetFilters()" class="btn-clear-filters" style="margin-top:1rem;">Clear All Filters</button>
      </div>
    `;
    if (pagEl) pagEl.innerHTML = '';
    return;
  }

  const slice = filtered.slice(0, state.visibleCount);
  container.innerHTML = slice.map(p => {
    const ctaText = p.id === 'real-av-tvs'
      ? 'Click to View All TV Collection →'
      : 'Click to View Collection →';
    const orig = formatCurrency(p.originalPrice);
    const offer = formatCurrency(p.offerPrice ?? p.price);
    const disc = calcDiscount(p.originalPrice, p.offerPrice ?? p.price);
    const priceHtml = (orig || offer)
      ? `<div style="display:flex;flex-direction:column;align-items:center;gap:0.15rem;margin:0.15rem 0;">
           ${orig ? `<span style="text-decoration:line-through;color:#64748B;font-size:0.86rem;font-weight:600;">${orig}</span>` : ''}
           <div style="display:flex;align-items:center;gap:0.4rem;">
             ${offer ? `<strong style="color:#C62828;font-size:1.12rem;font-weight:900;">${offer}</strong>` : ''}
             ${disc > 0 ? `<span style="background:#DCFCE7;color:#166534;font-size:0.72rem;font-weight:800;padding:0.12rem 0.45rem;border-radius:999px;">${disc}% OFF</span>` : ''}
           </div>
         </div>`
      : '';
    return `
      <article class="product-card" data-id="${escapeHtml(p.id)}" onclick="openProductQuickView('${escapeHtml(p.id)}')" style="cursor:pointer;text-align:center;">
        ${p.badge ? `<span class="card-badge">${escapeHtml(p.badge)}</span>` : ''}
        <div class="card-img-wrap" style="padding:1rem;background:#FFFFFF;">
          <img src="${escapeHtml(p.image || 'assets/images/siva-logo.jpg')}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async" onerror="this.src='assets/images/siva-logo.jpg'">
        </div>
        <div class="card-body" style="align-items:center;gap:0.55rem;">
          <h3 class="card-title" style="font-size:1.02rem;line-height:1.3;">${escapeHtml(p.name)}</h3>
          ${priceHtml}
          <button type="button" class="btn-header-call" style="background:#C62828;color:#FFFFFF;border-color:#C62828;width:100%;justify-content:center;">
            ${ctaText}
          </button>
        </div>
      </article>
    `;
  }).join('');

  if (pagEl) {
    if (filtered.length > state.visibleCount) {
      pagEl.innerHTML = `<button class="btn-load-more" onclick="loadMoreProducts()">Load More (${filtered.length - state.visibleCount} remaining)</button>`;
    } else {
      pagEl.innerHTML = '';
    }
  }
}

function loadMoreProducts() {
  state.visibleCount += state.pageSize;
  renderProducts();
}

function openWeddingExplorer() {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'திருமண சீர்வரிசை — Wedding Seer Varisai Collections';

  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const pkgs = state.packages || [];

  body.innerHTML = pkgs.length ? `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:0.95rem;max-height:68vh;overflow-y:auto;padding-right:0.25rem;">
      ${pkgs.map(pkg => {
        const orig = formatCurrency(pkg.originalPrice);
        const offer = formatCurrency(pkg.offerPrice);
        const disc = calcDiscount(pkg.originalPrice, pkg.offerPrice);
        const msg = `Hello ${biz},\n\nI am interested in Wedding Package: ${pkg.name}${pkg.tamilName ? ' (' + pkg.tamilName + ')' : ''}.\nPlease share complete details and price.`;
        const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
        return `
          <div style="background:#FFFDF5;border:1.5px solid #EAB308;border-radius:12px;padding:0.9rem;display:flex;flex-direction:column;gap:0.5rem;">
            <div style="background:#FFFFFF;border-radius:8px;padding:0.35rem;border:1px solid #FDE68A;height:165px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
              <img src="${escapeHtml(pkg.image || 'assets/images/siva-logo.jpg')}" alt="${escapeHtml(pkg.name)}" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
            </div>
            <strong style="font-size:0.95rem;color:#111827;">${escapeHtml(pkg.name)}</strong>
            ${pkg.tamilName ? `<span style="font-size:0.82rem;font-weight:700;color:#991B1B;">${escapeHtml(pkg.tamilName)}</span>` : ''}
            ${pkg.description ? `<p style="font-size:0.78rem;color:#475569;margin:0;line-height:1.4;">${escapeHtml(pkg.description)}</p>` : ''}
            ${(orig || offer) ? `
              <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
                ${orig ? `<span style="text-decoration:line-through;color:#64748B;font-size:0.82rem;">${orig}</span>` : ''}
                ${offer ? `<strong style="color:#C62828;font-size:1rem;">${offer}</strong>` : ''}
                ${disc > 0 ? `<span style="background:#DCFCE7;color:#166534;font-size:0.7rem;font-weight:800;padding:0.1rem 0.45rem;border-radius:999px;">${disc}% OFF</span>` : ''}
              </div>
            ` : ''}
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;margin-top:auto;">💬 Enquire Wedding Package</a>
          </div>
        `;
      }).join('')}
    </div>
  ` : '<p style="text-align:center;color:#64748B;padding:2rem;">Custom Wedding Seer Varisai packages available in showroom. Contact +91 97878 99799.</p>';
  modal.classList.add('active');
}

function filterByCategory(catId) {
  state.offersOnly = false;
  if (catId === 'paathiram') {
    state.activeCategory = 'all';
    renderProducts();
    openVesselsExplorer();
    return;
  }
  if (catId === 'furniture') {
    state.activeCategory = 'all';
    renderProducts();
    openFurnitureExplorer();
    return;
  }
  if (catId === 'wedding') {
    state.activeCategory = 'all';
    renderProducts();
    openWeddingExplorer();
    return;
  }
  state.activeCategory = catId || 'all';
  state.activeSubcategory = 'all';
  state.visibleCount = state.pageSize;
  renderCategories();
  populateFilterOptions();
  renderProducts();
  const catSec = document.getElementById('catalogSection');
  if (catSec) catSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetFilters() {
  state.activeCategory = 'all';
  state.activeSubcategory = 'all';
  state.activeBrand = 'all';
  state.searchQuery = '';
  state.minPrice = '';
  state.maxPrice = '';
  state.offersOnly = false;
  state.availability = 'all';
  state.sortBy = 'featured';
  state.visibleCount = state.pageSize;

  ['headerSearchInput', 'mobileSearchInput', 'filterSearchInput', 'filterMinPrice', 'filterMaxPrice'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const offersEl = document.getElementById('filterOffersOnly');
  if (offersEl) offersEl.checked = false;
  const availEl = document.getElementById('filterAvailability');
  if (availEl) availEl.value = 'all';
  const sortEl = document.getElementById('sortSelect');
  if (sortEl) sortEl.value = 'featured';

  renderCategories();
  populateFilterOptions();
  renderProducts();
}

function getBrandBadgeHtml(brand) {
  const b = brand.toLowerCase();
  if (b.includes('samsung')) return `<span style="display:inline-block;background:#1428A0;color:#fff;font-weight:900;font-size:0.85rem;letter-spacing:1.1px;padding:0.28rem 0.85rem;border-radius:999px;">SAMSUNG</span>`;
  if (b === 'lg') return `<span style="display:inline-flex;align-items:center;gap:0.35rem;font-weight:900;font-size:1rem;color:#334155;"><span style="width:24px;height:24px;border-radius:50%;background:#A50034;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:0.7rem;">LG</span> LG</span>`;
  if (b.includes('sony')) return `<span style="font-family:Georgia,serif;font-weight:900;font-size:1.1rem;color:#0F172A;letter-spacing:1.4px;">SONY</span>`;
  if (b.includes('xiaomi') || b.includes('(mi)')) return `<span style="display:inline-flex;align-items:center;gap:0.35rem;font-weight:800;color:#111827;"><span style="background:#FF6900;color:#fff;font-weight:900;font-size:0.8rem;padding:0.2rem 0.45rem;border-radius:6px;">mi</span> Xiaomi</span>`;
  if (b === 'tcl') return `<span style="background:#E11D48;color:#fff;font-weight:900;font-size:0.85rem;padding:0.25rem 0.65rem;border-radius:4px;letter-spacing:0.8px;">TCL</span>`;
  if (b.includes('hisense')) return `<span style="font-weight:900;font-size:1.02rem;color:#00A896;">Hisense</span>`;
  if (b.includes('panasonic')) return `<span style="font-weight:900;font-size:1.02rem;color:#0041C2;">Panasonic</span>`;
  if (b.includes('haier')) return `<span style="font-weight:900;font-size:1.08rem;color:#005AAB;">Haier</span>`;
  if (b === 'vu') return `<span style="background:#111827;color:#EF4444;font-weight:900;font-size:0.95rem;padding:0.2rem 0.65rem;border-radius:6px;letter-spacing:0.5px;">Vu</span>`;
  if (b.includes('acer')) return `<span style="font-weight:900;font-size:1.08rem;color:#83B81A;font-style:italic;">acer</span>`;
  if (b.includes('onida')) return `<span style="font-weight:900;font-size:1rem;color:#B91C1C;letter-spacing:0.8px;">ONIDA</span>`;
  if (b.includes('lloyd')) return `<span style="background:#1E3A8A;color:#fff;font-weight:900;font-size:0.85rem;padding:0.22rem 0.65rem;border-radius:4px;letter-spacing:0.8px;">LLOYD</span>`;
  if (b.includes('toshiba')) return `<span style="font-weight:900;font-size:0.98rem;color:#DC2626;letter-spacing:1px;">TOSHIBA</span>`;
  if (b === 'bpl') return `<span style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#0284C7;color:#fff;font-weight:900;font-size:0.78rem;">BPL</span>`;
  if (b.includes('sansui')) return `<span style="font-weight:900;font-size:0.98rem;color:#475569;letter-spacing:0.6px;">SANSUI</span>`;
  if (b.includes('iffalcon')) return `<span style="font-weight:800;font-size:0.95rem;color:#334155;letter-spacing:0.6px;">iFFALCON</span>`;
  if (b.includes('kodak')) return `<span style="background:#FACC15;color:#DC2626;font-weight:900;font-size:0.9rem;padding:0.22rem 0.6rem;border-radius:4px;">Kodak</span>`;
  if (b.includes('thomson')) return `<span style="font-weight:900;font-size:0.95rem;color:#E11D48;letter-spacing:0.8px;">THOMSON</span>`;
  if (b.includes('preethi')) return `<span style="font-weight:900;font-size:1.05rem;color:#DC2626;border-bottom:2.5px solid #DC2626;">Preethi</span>`;
  if (b.includes('butterfly')) return `<span style="font-weight:900;font-size:1.02rem;color:#EA580C;">🦋 Butterfly</span>`;
  if (b.includes('prestige')) return `<span style="font-family:Georgia,serif;font-style:italic;font-weight:800;font-size:1rem;color:#B91C1C;border:1px solid #CBD5E1;padding:0.15rem 0.65rem;border-radius:8px;">Prestige</span>`;
  if (b.includes('usha')) return `<span style="display:inline-flex;gap:3px;">${['U','S','H','A'].map(ch => `<span style="background:#DC2626;color:#fff;font-weight:900;font-size:0.75rem;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;border-radius:3px;">${ch}</span>`).join('')}</span>`;
  if (b.includes('philips')) return `<span style="font-weight:900;font-size:0.98rem;color:#0B5ED7;">🛡️ PHILIPS</span>`;
  if (b.includes('whirlpool')) return `<span style="font-weight:900;font-size:1rem;color:#1E293B;border-bottom:3px solid #F59E0B;">Whirlpool</span>`;
  if (b.includes('godrej')) return `<span style="font-family:Georgia,serif;font-style:italic;font-weight:900;font-size:1.08rem;color:#0284C7;">Godrej</span>`;
  if (b.includes('voltas')) return `<span style="font-weight:900;font-size:0.95rem;color:#0369A1;">VOLTAS • beko</span>`;
  if (b === 'ifb') return `<span style="font-weight:900;font-size:1.05rem;color:#1D4ED8;letter-spacing:0.8px;">IFB</span>`;
  if (b.includes('bosch')) return `<span style="font-weight:900;font-size:1.02rem;color:#0F172A;letter-spacing:0.6px;">BOSCH</span>`;
  if (b.includes('blue star')) return `<span style="background:#1D4ED8;color:#fff;font-weight:900;font-size:0.82rem;padding:0.22rem 0.6rem;border-radius:4px;letter-spacing:0.5px;">★ BLUE STAR</span>`;
  if (b.includes('carrier')) return `<span style="background:#1E3A8A;color:#fff;font-family:Georgia,serif;font-style:italic;font-weight:800;font-size:0.9rem;padding:0.2rem 0.75rem;border-radius:999px;">Carrier</span>`;
  if (b.includes('daikin')) return `<span style="font-weight:900;font-size:1.02rem;color:#0097E0;">▸ DAIKIN</span>`;
  if (b.includes('sujata')) return `<span style="font-weight:900;font-size:1rem;color:#1D4ED8;letter-spacing:0.6px;">SUJATA</span>`;
  if (b.includes('bajaj')) return `<span style="font-weight:900;font-size:1rem;color:#0284C7;letter-spacing:0.6px;">BAJAJ</span>`;
  if (b.includes('havells')) return `<span style="font-weight:900;font-size:0.98rem;color:#DC2626;letter-spacing:0.5px;">HAVELLS</span>`;
  if (b.includes('vidiem')) return `<span style="font-weight:900;font-size:1.02rem;color:#DC2626;">Vidiem</span>`;
  if (b.includes('pigeon')) return `<span style="background:#DC2626;color:#fff;font-weight:900;font-size:0.86rem;padding:0.2rem 0.65rem;border-radius:999px;">Pigeon</span>`;
  if (b.includes('crompton')) return `<span style="font-weight:900;font-size:0.98rem;color:#0369A1;">Crompton</span>`;
  if (b.includes('orient')) return `<span style="font-weight:900;font-size:0.95rem;color:#EA580C;">orient electric</span>`;
  if (b.includes('sowbaghya')) return `<span style="font-weight:900;font-size:0.92rem;color:#DC2626;letter-spacing:0.5px;">SOWBAGHYA</span>`;
  if (b.includes('sunflame')) return `<span style="font-weight:900;font-size:1rem;color:#DC2626;border:1.5px solid #F59E0B;padding:0.15rem 0.55rem;border-radius:6px;">Sunflame</span>`;
  if (b.includes('faber')) return `<span style="font-weight:900;font-size:1.05rem;color:#DC2626;letter-spacing:0.4px;">faber</span>`;
  if (b.includes('hawkins')) return `<span style="display:inline-flex;align-items:center;justify-content:center;background:#DC2626;color:#FACC15;font-weight:900;font-size:0.86rem;padding:0.2rem 0.65rem;border-radius:999px;border:2px solid #FACC15;">Hawkins</span>`;
  if (b.includes('vinod')) return `<span style="font-weight:900;font-size:1.02rem;color:#DC2626;letter-spacing:0.6px;">VINOD</span>`;
  if (b.includes('united')) return `<span style="font-weight:900;font-size:0.98rem;color:#DC2626;letter-spacing:0.5px;">UNITED</span>`;
  if (b.includes('premier')) return `<span style="font-weight:900;font-size:1rem;color:#DC2626;">Premier</span>`;
  if (b.includes('cello')) return `<span style="background:#DC2626;color:#fff;font-weight:900;font-size:0.86rem;padding:0.2rem 0.6rem;border-radius:4px;">cello</span>`;
  if (b.includes('elgi')) return `<span style="background:#1E3A8A;color:#fff;font-weight:900;font-size:0.82rem;padding:0.2rem 0.65rem;border-radius:999px;">ULTRA</span>`;
  if (b.includes('lakshmi')) return `<span style="font-weight:900;font-size:1rem;color:#7C3AED;">Lakshmi</span>`;
  if (b.includes('v-guard')) return `<span style="font-weight:900;font-size:0.98rem;color:#D97706;">V-GUARD</span>`;
  if (b.includes('atomberg')) return `<span style="font-weight:900;font-size:0.98rem;color:#111827;">🟡 atomberg</span>`;
  if (b.includes('superfan')) return `<span style="font-weight:900;font-size:0.98rem;color:#0F172A;">Superfan</span>`;
  if (b.includes('polycab')) return `<span style="font-weight:900;font-size:0.98rem;color:#DC2626;letter-spacing:0.6px;">POLYCAB</span>`;
  if (b.includes('luminous')) return `<span style="font-weight:900;font-size:0.98rem;color:#1D4ED8;letter-spacing:0.5px;">LUMINOUS</span>`;
  if (b.includes('racold')) return `<span style="font-weight:900;font-size:0.98rem;color:#0072BC;">Racold</span>`;
  if (b.includes('kent')) return `<span style="background:#0B4EA2;color:#fff;font-weight:900;font-size:0.86rem;padding:0.2rem 0.65rem;border-radius:4px;letter-spacing:0.8px;">KENT</span>`;
  if (b.includes('aquaguard')) return `<span style="font-weight:900;font-size:0.95rem;color:#005B9A;">Aquaguard</span>`;
  if (b.includes('pureit')) return `<span style="font-weight:900;font-size:0.98rem;color:#0066B2;">pureit</span>`;
  return `<span style="font-weight:900;font-size:0.98rem;color:#991B1B;">${escapeHtml(brand)}</span>`;
}

function getBrandRateHtml(productId, brandName, activeOption = 'all') {
  const rates = state.settings?.brandRates;
  if (!rates || typeof rates !== 'object') return '';
  let entry = null;
  let matchedOpt = '';

  if (activeOption && activeOption !== 'all') {
    const exactKey = `${productId}::${brandName}::${activeOption}`;
    if (rates[exactKey]) {
      entry = rates[exactKey];
      matchedOpt = activeOption;
    }
  }
  if (!entry) {
    const defKey = `${productId}::${brandName}::Default`;
    if (rates[defKey]) {
      entry = rates[defKey];
    } else {
      const prefix = `${productId}::${brandName}::`;
      const found = Object.entries(rates).find(([k]) => k.startsWith(prefix));
      if (found) {
        entry = found[1];
        matchedOpt = found[0].slice(prefix.length);
      }
    }
  }
  if (!entry) return '';
  const orig = formatCurrency(entry.originalPrice);
  const offer = formatCurrency(entry.offerPrice);
  if (!orig && !offer) return '';
  const disc = calcDiscount(entry.originalPrice, entry.offerPrice);
  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.4rem;background:#FFFFFF;border:1px solid #FECACA;border-radius:8px;padding:0.35rem 0.55rem;">
      <div style="display:flex;flex-direction:column;line-height:1.2;">
        ${matchedOpt && matchedOpt !== 'Default' ? `<span style="font-size:0.68rem;color:#64748B;font-weight:700;">${escapeHtml(matchedOpt)}</span>` : ''}
        <div style="display:flex;align-items:baseline;gap:0.35rem;flex-wrap:wrap;">
          ${orig ? `<span style="text-decoration:line-through;color:#64748B;font-size:0.78rem;font-weight:600;">${orig}</span>` : ''}
          ${offer ? `<strong style="color:#C62828;font-size:0.95rem;font-weight:900;">${offer}</strong>` : ''}
        </div>
      </div>
      ${disc > 0 ? `<span style="background:#DCFCE7;color:#166534;font-size:0.68rem;font-weight:800;padding:0.12rem 0.45rem;border-radius:999px;white-space:nowrap;">${disc}% OFF</span>` : ''}
    </div>
  `;
}

const TV_BRANDS_DATA = [
  { brand: 'Samsung', sizes: ['32"', '43"', '50"', '55"', '65"', '75"', '85"'] },
  { brand: 'LG', sizes: ['32"', '43"', '50"', '55"', '65"', '75"', '77"', '83"'] },
  { brand: 'Sony', sizes: ['32"', '43"', '50"', '55"', '65"', '75"', '85"'] },
  { brand: 'Xiaomi (Mi)', sizes: ['32"', '40"', '43"', '50"', '55"', '65"'] },
  { brand: 'TCL', sizes: ['32"', '40"', '43"', '50"', '55"', '65"', '75"', '85"', '98"'] },
  { brand: 'Hisense', sizes: ['32"', '43"', '50"', '55"', '65"', '75"', '85"'] },
  { brand: 'Panasonic', sizes: ['32"', '43"', '50"', '55"', '65"'] },
  { brand: 'Haier', sizes: ['32"', '43"', '50"', '55"', '65"', '75"', '98"'] },
  { brand: 'Acer', sizes: ['32"', '40"', '43"', '50"', '55"', '65"'] },
  { brand: 'Onida', sizes: ['32"', '43"', '50"', '55"', '65"'] },
  { brand: 'Lloyd', sizes: ['32"', '43"', '50"', '55"', '65"'] },
  { brand: 'BPL', sizes: ['32"', '43"', '50"', '55"', '65"'] },
  { brand: 'iFFALCON', sizes: ['32"', '43"', '50"', '55"', '65"', '75"'] }
];

function renderBrands() {
  const grid = document.getElementById('brandsGrid');
  if (!grid) return;
  const counts = {};
  TV_BRANDS_DATA.forEach(item => {
    counts[item.brand] = `${item.sizes[0]} – ${item.sizes[item.sizes.length - 1]}`;
  });
  ['Preethi', 'Butterfly', 'IFB', 'Prestige', 'Usha', 'Bajaj', 'Crompton'].forEach(b => {
    if (!counts[b]) counts[b] = 'Showroom Brand';
  });

  grid.innerHTML = Object.keys(counts).map(b => `
    <button type="button" class="brand-card" onclick="openTvBrandExplorer('${escapeHtml(b)}')">
      <div class="brand-card-logo">${getBrandBadgeHtml(b)}</div>
      <div class="brand-card-footer">
        <span class="brand-card-name">${escapeHtml(b)}</span>
        <span class="brand-card-count">${escapeHtml(counts[b])}</span>
      </div>
    </button>
  `).join('');
}

function selectBrandFilter(brand) {
  state.activeBrand = brand;
  state.visibleCount = state.pageSize;
  populateFilterOptions();
  renderProducts();
  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
}

function renderGallery() {
  const tabsEl = document.getElementById('galleryTabs');
  const gridEl = document.getElementById('galleryGrid');
  if (!gridEl) return;

  const sections = ['All', ...new Set(state.gallery.map(g => g.section).filter(Boolean))];
  if (tabsEl) {
    tabsEl.innerHTML = sections.map(sec => `
      <button type="button" class="nav-cat-btn ${state.gallerySection === sec ? 'active' : ''}" onclick="setGallerySection('${escapeHtml(sec)}')">${escapeHtml(sec)}</button>
    `).join('');
  }

  const items = state.gallerySection === 'All'
    ? state.gallery
    : state.gallery.filter(g => g.section === state.gallerySection);

  gridEl.innerHTML = items.map((g, idx) => `
    <div class="gallery-card" onclick="openLightbox(${idx})">
      <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" loading="lazy" onerror="this.src='assets/images/siva-banner.jpg'">
      <div class="gallery-card-caption">
        <div style="font-size:0.7rem;color:#C62828;text-transform:uppercase;">${escapeHtml(g.section)}</div>
        <div>${escapeHtml(g.title)}</div>
      </div>
    </div>
  `).join('');
}

function setGallerySection(sec) {
  state.gallerySection = sec;
  renderGallery();
}

function openLightbox(idx) {
  const items = state.gallerySection === 'All'
    ? state.gallery
    : state.gallery.filter(g => g.section === state.gallerySection);
  if (!items.length) return;
  state.lightboxIndex = (idx + items.length) % items.length;
  const item = items[state.lightboxIndex];
  const overlay = document.getElementById('galleryLightbox');
  const img = document.getElementById('lightboxImg');
  const cap = document.getElementById('lightboxCaption');
  if (img) img.src = item.image;
  if (cap) cap.textContent = `${item.section} — ${item.title}`;
  if (overlay) overlay.classList.add('open');
}

function closeLightbox() {
  document.getElementById('galleryLightbox')?.classList.remove('open');
}

function stepLightbox(delta) {
  openLightbox(state.lightboxIndex + delta);
}

function openTvBrandExplorer(filterBrand = 'all', filterSize = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'TV Brands & Available Sizes (32" to 98")';

  const allSizes = ['32"', '40"', '43"', '50"', '55"', '65"', '75"', '77"', '83"', '85"', '98"'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';

  const filteredBrands = TV_BRANDS_DATA.filter(item => {
    if (filterBrand !== 'all' && item.brand !== filterBrand) return false;
    if (filterSize !== 'all' && !item.sizes.includes(filterSize)) return false;
    return true;
  });

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான TV Sizes (Inches) — Select Size:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${filterSize === 'all' ? 'active' : ''}" onclick="openTvBrandExplorer('${escapeHtml(filterBrand)}', 'all')">All Sizes</button>
          ${allSizes.map(sz => `<button type="button" class="nav-cat-btn ${filterSize === sz ? 'active' : ''}" onclick="openTvBrandExplorer('${escapeHtml(filterBrand)}', '${escapeHtml(sz)}')">${escapeHtml(sz)}</button>`).join('')}
          ${filterBrand !== 'all' ? `<button type="button" class="btn-clear-filters" onclick="openTvBrandExplorer('all', '${escapeHtml(filterSize)}')">Show All 18 Brands</button>` : ''}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filteredBrands.map((item, idx) => {
          const tvImgs = [
            'assets/images/products/real/tv-4k-led.jpg',
            'assets/images/products/av-1.jpg',
            'assets/images/products/av-2.jpg',
            'assets/images/products/av-3.jpg'
          ];
          const tvImg = tvImgs[idx % tvImgs.length];
          const sizeText = filterSize !== 'all' ? filterSize : item.sizes.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} TV (${filterSize !== 'all' ? filterSize : 'Available Sizes: ' + sizeText}).\nPlease share price and availability.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="position:relative;background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:130px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${tvImg}" alt="${escapeHtml(item.brand)} TV" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
                <span style="position:absolute;top:6px;left:6px;background:rgba(255,255,255,0.92);padding:2px 6px;border-radius:6px;font-size:0.7rem;font-weight:800;color:#111827;border:1px solid #E2E8F0;">${escapeHtml(item.brand)}</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.sizes.map(sz => `<span style="background:${filterSize === sz ? '#C62828' : '#FFFFFF'};color:${filterSize === sz ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(sz)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-av-tvs', item.brand, filterSize)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const FRIDGE_BRANDS_DATA = [
  { brand: 'LG', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/lg.jpg' },
  { brand: 'Samsung', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/samsung.jpg' },
  { brand: 'Whirlpool', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/whirlpool.jpg' },
  { brand: 'Godrej', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/godrej.jpg' },
  { brand: 'Haier', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/haier.jpg' },
  { brand: 'Panasonic', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/panasonic.jpg' },
  { brand: 'Lloyd', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/lloyd.jpg' },
  { brand: 'Voltas Beko', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/voltas-beko.jpg' },
  { brand: 'IFB', singleDoor: true, doubleDoor: true, image: 'assets/images/products/fridges/ifb.jpg' },
  { brand: 'Bosch', singleDoor: false, doubleDoor: true, image: 'assets/images/products/fridges/bosch.jpg' },
  { brand: 'Onida', singleDoor: true, doubleDoor: true, image: 'assets/images/products/clean/clean-fridges.jpg' }
];

function openFridgeBrandExplorer(doorFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Refrigerator Brands — Single Door & Double Door';

  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = FRIDGE_BRANDS_DATA.filter(item => {
    if (doorFilter === 'single') return item.singleDoor;
    if (doorFilter === 'double') return item.doubleDoor;
    return true;
  });

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">Door Type Filter:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${doorFilter === 'all' ? 'active' : ''}" onclick="openFridgeBrandExplorer('all')">All Brands (${FRIDGE_BRANDS_DATA.length})</button>
          <button type="button" class="nav-cat-btn ${doorFilter === 'single' ? 'active' : ''}" onclick="openFridgeBrandExplorer('single')">Single Door</button>
          <button type="button" class="nav-cat-btn ${doorFilter === 'double' ? 'active' : ''}" onclick="openFridgeBrandExplorer('double')">Double Door</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const typeLabel = doorFilter === 'single' ? 'Single Door' : (doorFilter === 'double' ? 'Double Door' : `${item.singleDoor ? 'Single Door & ' : ''}Double Door`);
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Refrigerator (${typeLabel}).\nPlease share available capacities and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:150px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Refrigerator" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.4rem;font-size:0.76rem;font-weight:700;">
                <span style="background:#FFFFFF;border:1px solid #CBD5E1;padding:0.15rem 0.45rem;border-radius:6px;color:${item.singleDoor ? '#047857' : '#64748B'};">Single Door: ${item.singleDoor ? '✅' : '—'}</span>
                <span style="background:#FFFFFF;border:1px solid #CBD5E1;padding:0.15rem 0.45rem;border-radius:6px;color:${item.doubleDoor ? '#047857' : '#64748B'};">Double Door: ${item.doubleDoor ? '✅' : '—'}</span>
              </div>
              ${getBrandRateHtml('real-fridges', item.brand, doorFilter === 'single' ? 'Single Door' : (doorFilter === 'double' ? 'Double Door' : 'all'))}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const AC_BRANDS_DATA = [
  { brand: 'Panasonic', capacities: ['1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/panasonic.jpg' },
  { brand: 'LG', capacities: ['1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/lg.jpg' },
  { brand: 'Whirlpool', capacities: ['1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/whirlpool.jpg' },
  { brand: 'Blue Star', capacities: ['0.8 Ton', '1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/blue-star.jpg' },
  { brand: 'Daikin', capacities: ['0.8 Ton', '1 Ton', '1.5 Ton', '1.8 Ton', '2 Ton'], image: 'assets/images/products/ac/daikin.jpg' },
  { brand: 'IFB', capacities: ['1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/ifb.jpg' },
  { brand: 'Samsung', capacities: ['1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/samsung.jpg' },
  { brand: 'Voltas', capacities: ['0.8 Ton', '1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/voltas.jpg' },
  { brand: 'Carrier', capacities: ['1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/carrier.jpg' },
  { brand: 'Godrej', capacities: ['1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/ac/godrej.jpg' },
  { brand: 'Haier', capacities: ['1 Ton', '1.5 Ton', '2 Ton'], image: 'assets/images/products/clean/clean-ac.jpg' }
];

function openAcBrandExplorer(tonFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Air Conditioner Brands & Capacities (0.8 Ton to 2 Ton)';

  const allTons = ['0.8 Ton', '1 Ton', '1.5 Ton', '1.8 Ton', '2 Ton'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = AC_BRANDS_DATA.filter(item => tonFilter === 'all' || item.capacities.includes(tonFilter));

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான Capacity — Select Tonnage:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${tonFilter === 'all' ? 'active' : ''}" onclick="openAcBrandExplorer('all')">All Capacities</button>
          ${allTons.map(t => `<button type="button" class="nav-cat-btn ${tonFilter === t ? 'active' : ''}" onclick="openAcBrandExplorer('${escapeHtml(t)}')">${escapeHtml(t)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const capText = tonFilter !== 'all' ? tonFilter : item.capacities.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Split Inverter AC (${capText}).\nPlease share price and installation details.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:145px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Air Conditioner" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.capacities.map(c => `<span style="background:${tonFilter === c ? '#C62828' : '#FFFFFF'};color:${tonFilter === c ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(c)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-ac', item.brand, tonFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)} AC</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const MIXER_BRANDS_DATA = [
  { brand: 'Preethi', watts: ['500W', '750W'], image: 'assets/images/products/mixers/preethi.jpg' },
  { brand: 'Sujata', watts: ['900W'], image: 'assets/images/products/mixers/sujata.jpg' },
  { brand: 'Butterfly', watts: ['500W', '750W'], image: 'assets/images/products/mixers/butterfly.jpg' },
  { brand: 'Prestige', watts: ['500W', '750W'], image: 'assets/images/products/mixers/prestige.jpg' },
  { brand: 'Philips', watts: ['500W', '750W', '1000W'], image: 'assets/images/products/mixers/philips.jpg' },
  { brand: 'Bajaj', watts: ['500W', '750W'], image: 'assets/images/products/mixers/bajaj.jpg' },
  { brand: 'Bosch', watts: ['500W', '750W', '1000W'], image: 'assets/images/products/mixers/bosch.jpg' },
  { brand: 'Panasonic', watts: ['550W', '750W'], image: 'assets/images/products/mixers/panasonic.jpg' },
  { brand: 'Havells', watts: ['500W', '750W'], image: 'assets/images/products/mixers/havells.jpg' },
  { brand: 'Usha', watts: ['500W', '750W'], image: 'assets/images/products/mixers/usha.jpg' },
  { brand: 'Vidiem', watts: ['550W', '750W', '1000W'], image: 'assets/images/products/mixers/vidiem.jpg' },
  { brand: 'Pigeon', watts: ['500W', '750W'], image: 'assets/images/products/mixers/pigeon.jpg' },
  { brand: 'Crompton', watts: ['500W', '750W'], image: 'assets/images/products/mixers/crompton.jpg' },
  { brand: 'Orient Electric', watts: ['500W', '750W'], image: 'assets/images/products/mixers/orient.jpg' },
  { brand: 'Sowbaghya', watts: ['500W', '750W'], image: 'assets/images/products/mixers/sowbaghya.jpg' }
];

function openMixerBrandExplorer(wattFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Mixer Grinder Brands & Motor Power (500W to 1000W)';

  const allWatts = ['500W', '550W', '750W', '900W', '1000W'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = MIXER_BRANDS_DATA.filter(item => wattFilter === 'all' || item.watts.includes(wattFilter));

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான Motor Power — Select Wattage:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${wattFilter === 'all' ? 'active' : ''}" onclick="openMixerBrandExplorer('all')">All Brands (${MIXER_BRANDS_DATA.length})</button>
          ${allWatts.map(w => `<button type="button" class="nav-cat-btn ${wattFilter === w ? 'active' : ''}" onclick="openMixerBrandExplorer('${escapeHtml(w)}')">${escapeHtml(w)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const wText = wattFilter !== 'all' ? wattFilter : item.watts.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Mixer Grinder (${wText}).\nPlease share available models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:145px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Mixer Grinder" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.watts.map(w => `<span style="background:${wattFilter === w ? '#C62828' : '#FFFFFF'};color:${wattFilter === w ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(w)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-mixers', item.brand, wattFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const GAS_STOVE_BRANDS_DATA = [
  { brand: 'Preethi', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/preethi.jpg' },
  { brand: 'Butterfly', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/butterfly.jpg' },
  { brand: 'Prestige', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/prestige.jpg' },
  { brand: 'Pigeon', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/pigeon.jpg' },
  { brand: 'Vidiem', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/vidiem.jpg' },
  { brand: 'Sunflame', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/sunflame.jpg' },
  { brand: 'Faber', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/faber.jpg' },
  { brand: 'Sowbaghya', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/sowbaghya.jpg' },
  { brand: 'Usha', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/usha.jpg' },
  { brand: 'Bajaj', burners: ['2 Burner', '3 Burner', '4 Burner'], image: 'assets/images/products/gas-stoves/bajaj.jpg' }
];

function openGasStoveBrandExplorer(burnerFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Gas Stove Brands — 2, 3 & 4 Burner Options';

  const allBurners = ['2 Burner', '3 Burner', '4 Burner'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = GAS_STOVE_BRANDS_DATA.filter(item => burnerFilter === 'all' || item.burners.includes(burnerFilter));

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான Burner Options — Select Burner:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${burnerFilter === 'all' ? 'active' : ''}" onclick="openGasStoveBrandExplorer('all')">All Brands (${GAS_STOVE_BRANDS_DATA.length})</button>
          ${allBurners.map(b => `<button type="button" class="nav-cat-btn ${burnerFilter === b ? 'active' : ''}" onclick="openGasStoveBrandExplorer('${escapeHtml(b)}')">${escapeHtml(b)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const bText = burnerFilter !== 'all' ? burnerFilter : item.burners.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Gas Stove (${bText}).\nPlease share available models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:145px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Gas Stove" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.burners.map(b => `<span style="background:${burnerFilter === b ? '#C62828' : '#FFFFFF'};color:${burnerFilter === b ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(b)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-gas-stoves', item.brand, burnerFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const WASHER_BRANDS_DATA = [
  { brand: 'IFB', capacities: ['6 kg', '6.5 kg', '7 kg', '8 kg', '9 kg', '10 kg'], image: 'assets/images/products/washers/ifb.jpg' },
  { brand: 'Samsung', capacities: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg', '12 kg'], image: 'assets/images/products/washers/samsung.jpg' },
  { brand: 'Whirlpool', capacities: ['6 kg', '7 kg', '7.5 kg', '8 kg', '9 kg', '10 kg'], image: 'assets/images/products/washers/whirlpool.jpg' },
  { brand: 'Haier', capacities: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg', '12 kg'], image: 'assets/images/products/washers/haier.jpg' },
  { brand: 'LG', capacities: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg', '12 kg'], image: 'assets/images/products/washers/lg.jpg' },
  { brand: 'Bosch', capacities: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg'], image: 'assets/images/products/washers/bosch.jpg' },
  { brand: 'Godrej', capacities: ['6 kg', '6.5 kg', '7 kg', '8 kg', '9 kg'], image: 'assets/images/products/washers/godrej.jpg' },
  { brand: 'Panasonic', capacities: ['6 kg', '7 kg', '8 kg', '9 kg', '10 kg'], image: 'assets/images/products/washers/panasonic.jpg' },
  { brand: 'Voltas Beko', capacities: ['6 kg', '7 kg', '8 kg', '9 kg'], image: 'assets/images/products/washers/voltas-beko.jpg' },
  { brand: 'Onida', capacities: ['6 kg', '7 kg', '8 kg', '9 kg'], image: 'assets/images/products/washers/onida.jpg' },
  { brand: 'Acer', capacities: ['6 kg', '7 kg', '8 kg'], image: 'assets/images/products/washers/acer.jpg' },
  { brand: 'BPL', capacities: ['6 kg', '7 kg', '8 kg'], image: 'assets/images/products/washers/bpl.jpg' }
];

function openWasherBrandExplorer(kgFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Washing Machine Brands & Capacities (6 kg to 12 kg)';

  const allKgs = ['6 kg', '6.5 kg', '7 kg', '7.5 kg', '8 kg', '9 kg', '10 kg', '12 kg'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = WASHER_BRANDS_DATA.filter(item => kgFilter === 'all' || item.capacities.includes(kgFilter));

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான Capacity — Select Kg:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${kgFilter === 'all' ? 'active' : ''}" onclick="openWasherBrandExplorer('all')">All Brands (${WASHER_BRANDS_DATA.length})</button>
          ${allKgs.map(k => `<button type="button" class="nav-cat-btn ${kgFilter === k ? 'active' : ''}" onclick="openWasherBrandExplorer('${escapeHtml(k)}')">${escapeHtml(k)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const capText = kgFilter !== 'all' ? kgFilter : item.capacities.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Washing Machine (${capText}).\nPlease share Front Load / Top Load models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:145px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Washing Machine" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.capacities.map(k => `<span style="background:${kgFilter === k ? '#C62828' : '#FFFFFF'};color:${kgFilter === k ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(k)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-washers', item.brand, kgFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const COOKER_BRANDS_DATA = [
  { brand: 'Prestige', capacity: '1.5L – 12L', image: 'assets/images/products/cookers/prestige.jpg' },
  { brand: 'Hawkins', capacity: '1.5L – 12L', image: 'assets/images/products/cookers/hawkins.jpg' },
  { brand: 'Butterfly', capacity: '1.5L – 10L', image: 'assets/images/products/cookers/butterfly.jpg' },
  { brand: 'Pigeon', capacity: '1.5L – 12L', image: 'assets/images/products/cookers/pigeon.jpg' },
  { brand: 'Preethi', capacity: '2L – 5L', image: 'assets/images/products/cookers/preethi.jpg' },
  { brand: 'Vinod', capacity: '1.5L – 10L', image: 'assets/images/products/cookers/vinod.jpg' },
  { brand: 'United', capacity: '1.5L – 12L', image: 'assets/images/products/cookers/united.jpg' },
  { brand: 'Premier', capacity: '1.5L – 10L', image: 'assets/images/products/cookers/premier.jpg' },
  { brand: 'Sowbaghya', capacity: '2L – 10L', image: 'assets/images/products/cookers/sowbaghya.jpg' },
  { brand: 'Vidiem', capacity: '2L – 5L', image: 'assets/images/products/cookers/vidiem.jpg' }
];

function openCookerBrandExplorer(capFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Pressure Cooker Brands & Capacities (1.5L to 12L)';

  const allCaps = ['1.5L – 12L', '1.5L – 10L', '2L – 10L', '2L – 5L'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = COOKER_BRANDS_DATA.filter(item => capFilter === 'all' || item.capacity === capFilter);

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான Capacity — Select Range:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${capFilter === 'all' ? 'active' : ''}" onclick="openCookerBrandExplorer('all')">All Brands (${COOKER_BRANDS_DATA.length})</button>
          ${allCaps.map(c => `<button type="button" class="nav-cat-btn ${capFilter === c ? 'active' : ''}" onclick="openCookerBrandExplorer('${escapeHtml(c)}')">${escapeHtml(c)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Pressure Cooker (Capacity: ${item.capacity}).\nPlease share available sizes and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:145px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Pressure Cooker" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div>
                <span style="background:#FFFFFF;border:1px solid #CBD5E1;color:#991B1B;font-size:0.76rem;font-weight:800;padding:0.18rem 0.55rem;border-radius:6px;display:inline-block;">Capacity: ${escapeHtml(item.capacity)}</span>
              </div>
              ${getBrandRateHtml('real-cookers', item.brand, capFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const WET_GRINDER_BRANDS_DATA = [
  { brand: 'Usha', capacities: ['2L'], image: 'assets/images/products/wet-grinders/usha.jpg' },
  { brand: 'Cello', capacities: ['2L'], image: 'assets/images/products/wet-grinders/cello.jpg' },
  { brand: 'Butterfly', capacities: ['1.5L', '2L'], image: 'assets/images/products/wet-grinders/butterfly.jpg' },
  { brand: 'Elgi Ultra', capacities: ['1.25L', '2L', '2.5L'], image: 'assets/images/products/wet-grinders/elgi-ultra.jpg' },
  { brand: 'Premier', capacities: ['1.5L', '2L'], image: 'assets/images/products/wet-grinders/premier.jpg' },
  { brand: 'Sowbaghya', capacities: ['2L', '3L', '5L'], image: 'assets/images/products/wet-grinders/sowbaghya.jpg' },
  { brand: 'Preethi', capacities: ['2L'], image: 'assets/images/products/wet-grinders/preethi.jpg' },
  { brand: 'Prestige', capacities: ['2L'], image: 'assets/images/products/wet-grinders/prestige.jpg' },
  { brand: 'Vidiem', capacities: ['2L'], image: 'assets/images/products/wet-grinders/vidiem.jpg' },
  { brand: 'Pigeon', capacities: ['2L'], image: 'assets/images/products/wet-grinders/pigeon.jpg' },
  { brand: 'Panasonic', capacities: ['2L'], image: 'assets/images/products/wet-grinders/panasonic.jpg' },
  { brand: 'Lakshmi', capacities: ['2L', '3L', '5L', '10L'], image: 'assets/images/products/wet-grinders/lakshmi.jpg' },
  { brand: 'Crompton', capacities: ['2L'], image: 'assets/images/products/wet-grinders/crompton.jpg' }
];

function openWetGrinderBrandExplorer(capFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Wet Grinder Brands & Capacities (1.25L to 10L)';

  const allCaps = ['1.25L', '1.5L', '2L', '2.5L', '3L', '5L', '10L'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = WET_GRINDER_BRANDS_DATA.filter(item => capFilter === 'all' || item.capacities.includes(capFilter));

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான Capacity — Select Litre:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${capFilter === 'all' ? 'active' : ''}" onclick="openWetGrinderBrandExplorer('all')">All Brands (${WET_GRINDER_BRANDS_DATA.length})</button>
          ${allCaps.map(c => `<button type="button" class="nav-cat-btn ${capFilter === c ? 'active' : ''}" onclick="openWetGrinderBrandExplorer('${escapeHtml(c)}')">${escapeHtml(c)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const capText = capFilter !== 'all' ? capFilter : item.capacities.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Wet Grinder (${capText}).\nPlease share available models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:155px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Wet Grinder" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.capacities.map(c => `<span style="background:${capFilter === c ? '#C62828' : '#FFFFFF'};color:${capFilter === c ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(c)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-wet-grinders', item.brand, capFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const COMMERCIAL_GRINDER_BRANDS_DATA = [
  { brand: 'Butterfly', capacities: ['3L', '5L', '10L', '20L*'], image: 'assets/images/products/commercial-grinders/butterfly.jpg' },
  { brand: 'Sowbaghya', capacities: ['3L', '5L', '10L', '15L', '20L'], image: 'assets/images/products/commercial-grinders/sowbaghya.jpg' },
  { brand: 'Lakshmi', capacities: ['3L', '5L', '10L', '15L', '20L'], image: 'assets/images/products/commercial-grinders/lakshmi.jpg' }
];

function openCommercialGrinderBrandExplorer(capFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Commercial Wet Grinder Brands & Capacities (3L to 20L)';

  const allCaps = ['3L', '5L', '10L', '15L', '20L'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = COMMERCIAL_GRINDER_BRANDS_DATA.filter(item =>
    capFilter === 'all' || item.capacities.some(c => c.replace('*', '') === capFilter)
  );

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான Capacity Options — Select Litre:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${capFilter === 'all' ? 'active' : ''}" onclick="openCommercialGrinderBrandExplorer('all')">All Brands (${COMMERCIAL_GRINDER_BRANDS_DATA.length})</button>
          ${allCaps.map(c => `<button type="button" class="nav-cat-btn ${capFilter === c ? 'active' : ''}" onclick="openCommercialGrinderBrandExplorer('${escapeHtml(c)}')">${escapeHtml(c)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const capText = capFilter !== 'all' ? capFilter : item.capacities.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Commercial Wet Grinder (${capText}).\nPlease share available models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:155px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Commercial Wet Grinder" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.capacities.map(c => `<span style="background:${capFilter === c.replace('*', '') ? '#C62828' : '#FFFFFF'};color:${capFilter === c.replace('*', '') ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(c)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-commercial-grinders', item.brand, capFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const COOLER_BRANDS_DATA = [
  { brand: 'Crompton', capacity: '20L – 100L', image: 'assets/images/products/coolers/crompton.jpg' },
  { brand: 'Havells', capacity: '20L – 90L', image: 'assets/images/products/coolers/havells.jpg' },
  { brand: 'Voltas', capacity: '15L – 90L', image: 'assets/images/products/coolers/voltas.jpg' },
  { brand: 'Usha', capacity: '20L – 100L', image: 'assets/images/products/coolers/usha.jpg' },
  { brand: 'Blue Star', capacity: '20L – 90L', image: 'assets/images/products/coolers/blue-star.jpg' },
  { brand: 'Cello', capacity: '15L – 100L', image: 'assets/images/products/coolers/cello.jpg' },
  { brand: 'V-Guard', capacity: '20L – 85L', image: 'assets/images/products/coolers/v-guard.jpg' },
  { brand: 'Lloyd', capacity: '20L – 100L', image: 'assets/images/products/coolers/lloyd.jpg' }
];

function openCoolerBrandExplorer(capFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Air Cooler Brands & Capacities (15L to 100L)';

  const allCaps = ['20L – 100L', '20L – 90L', '15L – 90L', '15L – 100L', '20L – 85L'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = COOLER_BRANDS_DATA.filter(item => capFilter === 'all' || item.capacity === capFilter);

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">Tank Capacity — Select Range:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${capFilter === 'all' ? 'active' : ''}" onclick="openCoolerBrandExplorer('all')">All Brands (${COOLER_BRANDS_DATA.length})</button>
          ${allCaps.map(c => `<button type="button" class="nav-cat-btn ${capFilter === c ? 'active' : ''}" onclick="openCoolerBrandExplorer('${escapeHtml(c)}')">${escapeHtml(c)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Air Cooler (${item.capacity}).\nPlease share available models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:155px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Air Cooler" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div>
                <span style="background:#FFFFFF;border:1px solid #CBD5E1;color:#991B1B;font-size:0.76rem;font-weight:800;padding:0.18rem 0.55rem;border-radius:6px;display:inline-block;">Capacity: ${escapeHtml(item.capacity)}</span>
              </div>
              ${getBrandRateHtml('real-coolers', item.brand, capFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const FAN_BRANDS_DATA = [
  { brand: 'Usha', sweeps: ['300mm', '400mm', '450mm'], image: 'assets/images/products/fans/usha.jpg' },
  { brand: 'Bajaj', sweeps: ['300mm', '400mm', '450mm'], image: 'assets/images/products/fans/bajaj.jpg' },
  { brand: 'Crompton', sweeps: ['300mm', '400mm', '450mm'], image: 'assets/images/products/fans/crompton.jpg' },
  { brand: 'Havells', sweeps: ['300mm', '400mm', '450mm'], image: 'assets/images/products/fans/havells.jpg' },
  { brand: 'Orient Electric', sweeps: ['300mm', '400mm', '450mm'], image: 'assets/images/products/fans/orient.jpg' },
  { brand: 'V-Guard', sweeps: ['400mm', '450mm'], image: 'assets/images/products/fans/v-guard.jpg' },
  { brand: 'Atomberg', sweeps: ['400mm'], image: 'assets/images/products/fans/atomberg.jpg' },
  { brand: 'Panasonic', sweeps: ['300mm', '400mm'], image: 'assets/images/products/fans/panasonic.jpg' }
];

function openFanBrandExplorer(sweepFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Pedestal & Table Fan Brands (300mm to 450mm)';

  const allSweeps = ['300mm', '400mm', '450mm'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = FAN_BRANDS_DATA.filter(item => sweepFilter === 'all' || item.sweeps.includes(sweepFilter));

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">பொதுவான Blade Sweep Sizes — Select Sweep:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${sweepFilter === 'all' ? 'active' : ''}" onclick="openFanBrandExplorer('all')">All Brands (${FAN_BRANDS_DATA.length})</button>
          ${allSweeps.map(s => `<button type="button" class="nav-cat-btn ${sweepFilter === s ? 'active' : ''}" onclick="openFanBrandExplorer('${escapeHtml(s)}')">${escapeHtml(s)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const sText = sweepFilter !== 'all' ? sweepFilter : item.sweeps.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Pedestal / Table Fan (${sText}).\nPlease share available models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:155px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Fan" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.sweeps.map(s => `<span style="background:${sweepFilter === s ? '#C62828' : '#FFFFFF'};color:${sweepFilter === s ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(s)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-fans', item.brand, sweepFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const CEILING_FAN_BRANDS_DATA = [
  { brand: 'Crompton', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/ceiling-fans/crompton.jpg' },
  { brand: 'Usha', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/ceiling-fans/usha.jpg' },
  { brand: 'Havells', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/ceiling-fans/havells.jpg' },
  { brand: 'Bajaj', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/ceiling-fans/bajaj.jpg' },
  { brand: 'Orient Electric', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/ceiling-fans/orient.jpg' },
  { brand: 'Atomberg', tech: ['BLDC'], image: 'assets/images/products/ceiling-fans/atomberg.jpg' },
  { brand: 'V-Guard', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/ceiling-fans/v-guard.jpg' },
  { brand: 'Superfan', tech: ['BLDC'], image: 'assets/images/products/ceiling-fans/superfan.jpg' },
  { brand: 'Polycab', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/ceiling-fans/polycab.jpg' },
  { brand: 'Luminous', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/ceiling-fans/luminous.jpg' },
  { brand: 'Panasonic', tech: ['Conventional', 'BLDC'], image: 'assets/images/products/clean/clean-ceiling-fans.jpg' }
];

function openCeilingFanBrandExplorer(techFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Ceiling Fan Brands & Motor Technology (Conventional / BLDC)';

  const allTechs = ['Conventional', 'BLDC'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = CEILING_FAN_BRANDS_DATA.filter(item => techFilter === 'all' || item.tech.includes(techFilter));

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">Motor Technology — Select Type:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${techFilter === 'all' ? 'active' : ''}" onclick="openCeilingFanBrandExplorer('all')">All Brands (${CEILING_FAN_BRANDS_DATA.length})</button>
          ${allTechs.map(t => `<button type="button" class="nav-cat-btn ${techFilter === t ? 'active' : ''}" onclick="openCeilingFanBrandExplorer('${escapeHtml(t)}')">${escapeHtml(t)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const tText = techFilter !== 'all' ? techFilter : item.tech.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Ceiling Fan (${tText}).\nPlease share available models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:155px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Ceiling Fan" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.tech.map(t => `<span style="background:${techFilter === t ? '#C62828' : '#FFFFFF'};color:${techFilter === t ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(t)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-ceiling-fans', item.brand, techFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const MICROWAVE_BRANDS_DATA = [
  { brand: 'LG', capacities: ['20L', '21L', '28L', '32L'], image: 'assets/images/products/microwaves/lg.jpg' },
  { brand: 'Samsung', capacities: ['20L', '23L', '28L', '32L'], image: 'assets/images/products/microwaves/samsung.jpg' },
  { brand: 'IFB', capacities: ['20L', '23L', '25L', '30L'], image: 'assets/images/products/microwaves/ifb.jpg' },
  { brand: 'Panasonic', capacities: ['20L', '23L', '27L', '30L'], image: 'assets/images/products/microwaves/panasonic.jpg' },
  { brand: 'Godrej', capacities: ['19L', '20L', '23L', '30L'], image: 'assets/images/products/microwaves/godrej.jpg' },
  { brand: 'Whirlpool', capacities: ['20L', '25L', '30L'], image: 'assets/images/products/microwaves/whirlpool.jpg' },
  { brand: 'Haier', capacities: ['20L', '23L', '28L'], image: 'assets/images/products/microwaves/haier.jpg' },
  { brand: 'Bajaj', capacities: ['17L', '20L', '25L'], image: 'assets/images/products/microwaves/bajaj.jpg' }
];

function openMicrowaveBrandExplorer(capFilter = 'all') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Microwave Oven Brands & Capacity Options (17L – 32L)';

  const allCaps = ['17L', '19L', '20L', '21L', '23L', '25L', '27L', '28L', '30L', '32L'];
  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const filtered = MICROWAVE_BRANDS_DATA.filter(item => capFilter === 'all' || item.capacities.includes(capFilter));

  body.innerHTML = `
    <div>
      <div style="margin-bottom:1rem;">
        <div style="font-size:0.78rem;font-weight:800;color:#991B1B;text-transform:uppercase;margin-bottom:0.45rem;">Common Capacity — Select Size:</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="nav-cat-btn ${capFilter === 'all' ? 'active' : ''}" onclick="openMicrowaveBrandExplorer('all')">All Brands (${MICROWAVE_BRANDS_DATA.length})</button>
          ${allCaps.map(c => `<button type="button" class="nav-cat-btn ${capFilter === c ? 'active' : ''}" onclick="openMicrowaveBrandExplorer('${escapeHtml(c)}')">${escapeHtml(c)}</button>`).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
        ${filtered.map(item => {
          const cText = capFilter !== 'all' ? capFilter : item.capacities.join(', ');
          const msg = `Hello ${biz},\n\nI am interested in ${item.brand} Microwave Oven (${cText}).\nPlease share available models and price.`;
          const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
          return `
            <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
              <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:155px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <img src="${item.image}" alt="${escapeHtml(item.brand)} Microwave Oven" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>${getBrandBadgeHtml(item.brand)}</div>
                <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                ${item.capacities.map(c => `<span style="background:${capFilter === c ? '#C62828' : '#FFFFFF'};color:${capFilter === c ? '#FFFFFF' : '#111827'};border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:6px;">${escapeHtml(c)}</span>`).join('')}
              </div>
              ${getBrandRateHtml('real-microwaves', item.brand, capFilter)}
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

const WATER_HEATER_BRANDS_DATA = [
  { brand: 'Racold', tag: 'Instant & Storage Geysers', image: 'assets/images/products/water-heaters/racold.jpg' },
  { brand: 'V-Guard', tag: 'Instant & Storage Geysers', image: 'assets/images/products/water-heaters/v-guard.jpg' },
  { brand: 'Havells', tag: 'Instant & Storage Geysers', image: 'assets/images/products/water-heaters/havells.jpg' }
];

const IRON_BOX_BRANDS_DATA = [
  { brand: 'Philips', tag: 'Steam & Dry Iron Boxes', image: 'assets/images/products/iron-boxes/philips.jpg' },
  { brand: 'Bajaj', tag: 'Steam & Dry Iron Boxes', image: 'assets/images/products/iron-boxes/bajaj.jpg' },
  { brand: 'Usha', tag: 'Steam & Dry Iron Boxes', image: 'assets/images/products/iron-boxes/usha.jpg' }
];

const RO_SYSTEM_BRANDS_DATA = [
  { brand: 'KENT', tag: 'RO + UV + UF Water Purifier', image: 'assets/images/products/ro-systems/kent.jpg' },
  { brand: 'Aquaguard', tag: 'RO + UV + MTDS Water Purifier', image: 'assets/images/products/ro-systems/aquaguard.jpg' },
  { brand: 'Pureit', tag: 'RO + UV + Mineral Water Purifier', image: 'assets/images/products/ro-systems/pureit.jpg' }
];

const VESSELS_COLLECTIONS_DATA = [
  { title: 'Stainless Steel Vessels', tamil: 'சில்வர் பாத்திரங்கள்', image: 'assets/images/products/vessels/stainless-steel.jpg' },
  { title: 'Aluminium Vessels', tamil: 'அலுமினிய பாத்திரங்கள்', image: 'assets/images/products/vessels/aluminium.jpg' },
  { title: 'Brass & Copper Vessels', tamil: 'பித்தளை மற்றும் செம்பு பாத்திரங்கள்', image: 'assets/images/products/vessels/brass-copper.jpg' },
  { title: 'Non-Stick Cookware', tamil: 'நான்-ஸ்டிக் பாத்திரங்கள்', image: 'assets/images/products/vessels/non-stick.jpg' },
  { title: 'Cast Iron & Iron Cookware', tamil: 'இரும்பு பாத்திரங்கள்', image: 'assets/images/products/vessels/cast-iron.jpg' },
  { title: 'Kitchen Storage & Containers', tamil: 'சேமிப்பு டப்பாக்கள்', image: 'assets/images/products/vessels/kitchen-storage.jpg' },
  { title: 'Kitchen Tools & Accessories', tamil: 'சமையல் கருவிகள்', image: 'assets/images/products/vessels/kitchen-tools.jpg' },
  { title: 'Dinner Sets & Serveware', tamil: 'டின்னர் செட் & பரிமாறும் பாத்திரங்கள்', image: 'assets/images/products/vessels/dinner-sets.jpg' },
  { title: 'Commercial Kitchen Vessels', tamil: 'கமர்ஷியல் சமையல் பாத்திரங்கள்', image: 'assets/images/products/vessels/commercial-vessels.jpg' }
];

function openVesselsExplorer() {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Vessels & Kitchenware — பாத்திரங்கள் (9 Collections)';

  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';

  body.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:65vh;overflow-y:auto;padding-right:0.25rem;">
      ${VESSELS_COLLECTIONS_DATA.map(item => {
        const msg = `Hello ${biz},\n\nI am interested in ${item.title} (${item.tamil}).\nPlease share available items and price.`;
        const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
        return `
          <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.5rem;">
            <div style="background:#FFFFFF;border-radius:8px;padding:0.35rem;border:1px solid #E2E8F0;height:165px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
              <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
            </div>
            <strong style="font-size:0.92rem;color:#111827;line-height:1.25;">${escapeHtml(item.title)}</strong>
            <span style="font-size:0.82rem;font-weight:700;color:#991B1B;">${escapeHtml(item.tamil)}</span>
            ${getBrandRateHtml('real-paathiram', item.title, 'Default')}
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;margin-top:auto;">💬 Enquire Now</a>
          </div>
        `;
      }).join('')}
    </div>
  `;
  modal.classList.add('active');
}

function openSimpleBrandExplorer(title, productLabel, items, productId = '') {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = title;

  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';

  body.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:0.9rem;max-height:60vh;overflow-y:auto;padding-right:0.25rem;">
      ${items.map(item => {
        const msg = `Hello ${biz},\n\nI am interested in ${item.brand} ${productLabel}.\nPlease share available models and price.`;
        const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
        return `
          <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.85rem;display:flex;flex-direction:column;gap:0.55rem;">
            <div style="background:#FFFFFF;border-radius:8px;padding:0.4rem;border:1px solid #E2E8F0;height:155px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
              <img src="${item.image}" alt="${escapeHtml(item.brand)} ${escapeHtml(productLabel)}" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
              <div>${getBrandBadgeHtml(item.brand)}</div>
              <strong style="font-size:0.88rem;color:#111827;">${escapeHtml(item.brand)}</strong>
            </div>
            <span style="background:#FFFFFF;color:#111827;border:1px solid #CBD5E1;font-size:0.74rem;font-weight:700;padding:0.2rem 0.5rem;border-radius:6px;align-self:flex-start;">${escapeHtml(item.tag)}</span>
            ${productId ? getBrandRateHtml(productId, item.brand, 'Default') : ''}
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;">💬 Enquire ${escapeHtml(item.brand)}</a>
          </div>
        `;
      }).join('')}
    </div>
  `;
  modal.classList.add('active');
}

const FURNITURE_COLLECTIONS_DATA = [
  {
    title: '1. Sofa Sets',
    tamil: 'சோபா செட்கள்',
    image: 'assets/images/products/furniture/sofa-sets.jpg',
    types: ['Wooden Sofa Set (3+1+1, 3+2+1)', 'Fabric Sofa Set (2, 3, 5, 6 Seater)', 'Leatherette Sofa (3, 5, 6 Seater)', 'L-Shaped Sofa (5, 6, 7 Seater)', 'U-Shaped Sofa (7, 8 Seater)', 'Recliner Sofa (Single, Double, Triple)', 'Sofa Cum Bed (Single, Double)', 'Diwan Sofa (Wooden, Fabric)']
  },
  {
    title: '2. Cots & Beds',
    tamil: 'கட்டில்கள்',
    image: 'assets/images/products/furniture/cots-beds.jpg',
    types: ['Single Cot (3×6 ft)', 'Double Cot (4×6 ft)', 'Queen Size Cot (5×6.5 ft)', 'King Size Cot (6×6.5 ft)', 'Teak Wood Cot (தேக்கு மரக்கட்டில்)', 'Wooden & Hydraulic Storage Bed', 'Steel Cot (இரும்பு கட்டில்)', 'Folding Cot (மடக்கு கட்டில்)', 'Bunk Bed, Kids Bed & Diwan Cot']
  },
  {
    title: '3. Mattresses',
    tamil: 'மெத்தைகள்',
    image: 'assets/images/products/furniture/mattresses.jpg',
    types: ['Cotton, Coir, Foam & Memory Foam', 'Spring (Bonnell / Pocket Spring)', 'Orthopedic, Latex & Folding Mattress', 'Sizes: Single, Double, Queen, King', 'Thickness: 4", 5", 6", 8", 10", 12"'],
    brands: 'Kurlon, Sleepwell, Duroflex, Peps, Wakefit, The Sleep Company'
  },
  {
    title: '4. Dining Tables',
    tamil: 'டைனிங் டேபிள்கள்',
    image: 'assets/images/products/furniture/dining-tables.jpg',
    types: ['Wooden Dining Table (2, 4, 6, 8 Seater)', 'Glass Top Dining Table (4, 6 Seater)', 'Marble Top Dining Table (4, 6, 8 Seater)', 'Steel Dining Table (4, 6 Seater)', 'Folding Dining (2, 4 Seater) & Round Dining', 'Dining Chairs (Individual / Set)']
  },
  {
    title: '5. Wardrobes & Bero',
    tamil: 'பீரோக்கள்',
    image: 'assets/images/products/furniture/wardrobes-bero.jpg',
    types: ['Steel Bero (1, 2, 3 Door)', 'Wooden Bero (2, 3, 4 Door)', 'Mirror Bero & Locker Bero', 'Sliding Door Wardrobe (2, 3 Door)', 'Kids Wardrobe, Office Steel Cupboard', 'Plastic Cupboard (Lightweight Storage)'],
    brands: 'Godrej Interio, Nilkamal, Supreme, Cello'
  },
  {
    title: '6. Chairs',
    tamil: 'நாற்காலிகள்',
    image: 'assets/images/products/furniture/chairs.jpg',
    types: ['Wooden, Plastic & Steel Chairs', 'Arm Chair, Folding Chair & Rocking Chair', 'Recliner Chair (சாய்வு நாற்காலி)', 'Office & Revolving Chair', 'Study, Visitor & Kids Chair'],
    brands: 'Nilkamal, Supreme, Cello, Italica, AVRO, Prima'
  },
  {
    title: '7. Tables & Study Desks',
    tamil: 'மேசைகள்',
    image: 'assets/images/products/furniture/tables-desks.jpg',
    types: ['Study Table & Kids Study Table', 'Computer Table & Laptop Table', 'Office Table & Executive Table', 'Coffee, Centre & Side Tables', 'Folding Table & Reception Table']
  },
  {
    title: '8. Dressing Tables',
    tamil: 'டிரஸ்ஸிங் டேபிள்கள்',
    image: 'assets/images/products/furniture/dressing-tables.jpg',
    types: ['Wooden & Modern Dressing Table', 'Full-Length Mirror Dressing Table', 'Storage Dressing Table (Drawers & Cabinets)', 'Dressing Table with Stool (Combo Set)', 'Wall-Mounted Dressing Table']
  },
  {
    title: '9. TV Units & Showcases',
    tamil: 'டிவி ஸ்டாண்டுகள்',
    image: 'assets/images/products/furniture/tv-units-showcases.jpg',
    types: ['Wooden TV Stand & Wall-Mounted TV Unit', 'TV Cabinet & Entertainment Unit', 'Wooden, Glass & Corner Showcase', 'Bookshelf (புத்தக அலமாரி)']
  },
  {
    title: '10. Plastic Furniture',
    tamil: 'பிளாஸ்டிக் பர்னிச்சர்கள்',
    image: 'assets/images/products/furniture/plastic-furniture.jpg',
    types: ['Plastic Chairs, Tables & Stools', 'Plastic Cupboards & Shoe Racks', 'Plastic Drawer Cabinets (3, 4, 5 Drawer)', 'Plastic Kids & Dining Sets (4 Seater)', 'Plastic Outdoor / Garden Furniture'],
    brands: 'Nilkamal, Supreme, Cello, Italica, Prima, AVRO'
  },
  {
    title: '11. Office & Commercial Furniture',
    tamil: 'அலுவலக & கமர்ஷியல் பர்னிச்சர்',
    image: 'assets/images/products/furniture/office-commercial.jpg',
    types: ['Executive Chair, Office Desk & Workstation', 'Conference Table, Reception Sofa & Visitor Chair', 'Steel Filing Cabinet & Office Locker', 'School Desk & Bench, Classroom Chairs', 'Restaurant Tables & Waiting Area Bench']
  },
  {
    title: '12. Storage & Home Furniture',
    tamil: 'வீட்டு சேமிப்பு பர்னிச்சர்',
    image: 'assets/images/products/furniture/storage-home.jpg',
    types: ['Shoe Rack (செருப்பு ஸ்டாண்ட்)', 'Wooden Pooja Mandir (மர பூஜை மண்டபம்)', 'Crockery & Kitchen Cabinet', 'Chest of Drawers & Wooden Storage Box', 'Wall Shelves, Bedside Cabinet & Cloth Stand']
  },
  {
    title: '13. Baby & Kids Furniture',
    tamil: 'குழந்தைகள் பர்னிச்சர்',
    image: 'assets/images/products/furniture/baby-kids.jpg',
    types: ['Baby Cradle (குழந்தை தொட்டில்) & Baby Cot', 'Kids Study Table & Kids Chair', 'Kids Wardrobe & Kids Bunk Bed', 'Baby High Chair (Feeding) & Kids Bookshelf']
  }
];

function openFurnitureExplorer() {
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Furniture — மரச்சாமான்கள் (13 Collections)';

  const waNum = getWhatsappNumber();
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';

  body.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:0.95rem;max-height:68vh;overflow-y:auto;padding-right:0.25rem;">
      ${FURNITURE_COLLECTIONS_DATA.map(item => {
        const msg = `Hello ${biz},\n\nI am interested in ${item.title} (${item.tamil}).\nPlease share available models and price.`;
        const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
        return `
          <div style="background:#FFF8F8;border:1.5px solid #FECACA;border-radius:12px;padding:0.9rem;display:flex;flex-direction:column;gap:0.5rem;">
            <div style="background:#FFFFFF;border-radius:8px;padding:0.35rem;border:1px solid #E2E8F0;height:175px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
              <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy" style="max-height:100%;max-width:100%;object-fit:contain;">
            </div>
            <strong style="font-size:0.95rem;color:#111827;line-height:1.25;">${escapeHtml(item.title)}</strong>
            <span style="font-size:0.82rem;font-weight:700;color:#991B1B;">${escapeHtml(item.tamil)}</span>
            <ul style="margin:0.15rem 0;padding-left:1.05rem;font-size:0.76rem;color:#334155;line-height:1.45;">
              ${item.types.map(t => `<li>${escapeHtml(t)}</li>`).join('')}
            </ul>
            ${item.brands ? `<div style="font-size:0.74rem;color:#0F172A;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:6px;padding:0.35rem 0.5rem;"><strong>Brands:</strong> ${escapeHtml(item.brands)}</div>` : ''}
            ${getBrandRateHtml('real-furniture', item.title, 'Default')}
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn-header-wa" style="justify-content:center;font-size:0.8rem;padding:0.45rem 0.8rem;margin-top:auto;">💬 Enquire Now</a>
          </div>
        `;
      }).join('')}
    </div>
  `;
  modal.classList.add('active');
}

function openProductQuickView(id) {
  if (id === 'real-av-tvs') {
    openTvBrandExplorer('all', 'all');
    return;
  }
  if (id === 'real-fridges') {
    openFridgeBrandExplorer('all');
    return;
  }
  if (id === 'real-ac') {
    openAcBrandExplorer('all');
    return;
  }
  if (id === 'real-mixers') {
    openMixerBrandExplorer('all');
    return;
  }
  if (id === 'real-gas-stoves') {
    openGasStoveBrandExplorer('all');
    return;
  }
  if (id === 'real-washers') {
    openWasherBrandExplorer('all');
    return;
  }
  if (id === 'real-cookers') {
    openCookerBrandExplorer('all');
    return;
  }
  if (id === 'real-wet-grinders') {
    openWetGrinderBrandExplorer('all');
    return;
  }
  if (id === 'real-commercial-grinders') {
    openCommercialGrinderBrandExplorer('all');
    return;
  }
  if (id === 'real-coolers') {
    openCoolerBrandExplorer('all');
    return;
  }
  if (id === 'real-fans') {
    openFanBrandExplorer('all');
    return;
  }
  if (id === 'real-ceiling-fans') {
    openCeilingFanBrandExplorer('all');
    return;
  }
  if (id === 'real-microwaves') {
    openMicrowaveBrandExplorer('all');
    return;
  }
  if (id === 'real-water-heaters') {
    openSimpleBrandExplorer('Water Heater Brands (Racold • V-Guard • Havells)', 'Water Heater', WATER_HEATER_BRANDS_DATA, 'real-water-heaters');
    return;
  }
  if (id === 'real-iron-boxes') {
    openSimpleBrandExplorer('Iron Box Brands (Philips • Bajaj • Usha)', 'Iron Box', IRON_BOX_BRANDS_DATA, 'real-iron-boxes');
    return;
  }
  if (id === 'real-ro-systems') {
    openSimpleBrandExplorer('RO System Brands (KENT • Aquaguard • Pureit)', 'RO Water Purifier', RO_SYSTEM_BRANDS_DATA, 'real-ro-systems');
    return;
  }
  if (id === 'real-paathiram') {
    openVesselsExplorer();
    return;
  }
  if (id === 'real-furniture') {
    openFurnitureExplorer();
    return;
  }
  const p = state.products.find(item => item.id === id);
  if (!p) return;
  const modal = document.getElementById('productModal');
  const titleEl = document.getElementById('productModalTitle');
  const body = document.getElementById('productModalBody');
  if (!modal || !body) return;
  if (titleEl) titleEl.textContent = 'Product Details';

  const orig = formatCurrency(p.originalPrice);
  const offer = formatCurrency(p.offerPrice ?? p.price);
  const disc = calcDiscount(p.originalPrice, p.offerPrice ?? p.price);
  const shareUrl = `${window.location.origin}/product.html?id=${encodeURIComponent(p.id)}`;
  const waEn = buildProductWhatsappUrl(p, 1, false);
  const waTa = buildProductWhatsappUrl(p, 1, true);
  const imgs = (p.images && p.images.length) ? p.images : [p.image || 'assets/images/siva-logo.jpg'];

  const specsRows = Object.entries(p.specs || {}).map(([k, v]) => `
    <tr>
      <td style="padding:0.4rem 0.6rem;font-weight:700;color:#475569;border-bottom:1px solid #E2E8F0;text-transform:capitalize;">${escapeHtml(k)}</td>
      <td style="padding:0.4rem 0.6rem;color:#111827;border-bottom:1px solid #E2E8F0;">${escapeHtml(v)}</td>
    </tr>
  `).join('');

  body.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1.5rem;">
      <div>
        <img id="modalMainImg" src="${escapeHtml(imgs[0])}" alt="${escapeHtml(p.name)}" style="width:100%;max-height:320px;object-fit:contain;border-radius:12px;background:#FFF8F8;border:1px solid #E2E8F0;padding:0.5rem;">
        ${imgs.length > 1 ? `
          <div style="display:flex;gap:0.5rem;margin-top:0.5rem;flex-wrap:wrap;">
            ${imgs.map(im => `<img src="${escapeHtml(im)}" onclick="document.getElementById('modalMainImg').src='${escapeHtml(im)}'" style="width:56px;height:56px;object-fit:cover;border-radius:8px;cursor:pointer;border:1.5px solid #C62828;">`).join('')}
          </div>
        ` : ''}
      </div>
      <div>
        <div style="font-size:0.78rem;font-weight:800;color:#C62828;text-transform:uppercase;">${escapeHtml(p.brand)} ${p.modelNumber ? '• ' + escapeHtml(p.modelNumber) : ''}</div>
        <h3 style="font-size:1.25rem;font-weight:900;color:#111827;margin:0.35rem 0;">${escapeHtml(p.name)}</h3>
        <p style="font-size:0.88rem;color:#475569;margin-bottom:0.75rem;">${escapeHtml(p.fullDescription || p.shortDescription || '')}</p>
        <div style="margin-bottom:0.85rem;">
          ${offer ? `
            <span style="font-size:1.5rem;font-weight:900;color:#C62828;">${offer}</span>
            ${orig && disc > 0 ? `<span style="text-decoration:line-through;color:#64748B;margin-left:0.5rem;">${orig}</span>` : ''}
            ${disc > 0 ? `<span style="background:#FEE2E2;color:#991B1B;font-size:0.78rem;font-weight:800;padding:0.2rem 0.55rem;border-radius:999px;margin-left:0.5rem;">${disc}% OFF</span>` : ''}
          ` : `<span style="font-size:1.1rem;font-weight:800;color:#C62828;">Contact for Price</span>`}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
          <a href="${waEn}" target="_blank" rel="noopener" class="btn-header-wa">💬 WhatsApp Enquiry</a>
          <a href="${waTa}" target="_blank" rel="noopener" class="btn-header-call" style="border-color:#25D366;color:#128C7E;">💬 தமிழ் Enquiry</a>
          <button type="button" class="btn-clear-filters" onclick="addToEnquiryList('${escapeHtml(p.id)}')">+ Add to Enquiry List</button>
          <a href="${shareUrl}" class="btn-clear-filters" style="background:#F1F5F9;color:#111827;border-color:#CBD5E1;">🔗 Open Product Page</a>
        </div>
        ${specsRows ? `<table style="width:100%;border-collapse:collapse;font-size:0.84rem;">${specsRows}</table>` : ''}
      </div>
    </div>
  `;
  modal.classList.add('active');
}

function closeProductModal() {
  document.getElementById('productModal')?.classList.remove('active');
}

// Multi-product Enquiry List (LocalStorage ONLY for temporary customer enquiry list)
function loadEnquiryList() {
  try {
    const raw = localStorage.getItem(ENQUIRY_STORAGE_KEY);
    state.enquiryList = raw ? JSON.parse(raw) : [];
  } catch {
    state.enquiryList = [];
  }
}

function saveEnquiryList() {
  try {
    localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(state.enquiryList));
  } catch {}
}

function addToEnquiryList(productId) {
  const p = state.products.find(x => x.id === productId);
  if (!p) return;
  const existing = state.enquiryList.find(x => x.id === productId);
  if (existing) existing.qty += 1;
  else state.enquiryList.push({ id: p.id, name: p.name, brand: p.brand, price: p.offerPrice ?? p.price, image: p.image, qty: 1 });
  saveEnquiryList();
  renderEnquiryDrawer();
  showToast('Added to Enquiry List');
}

function updateEnquiryQty(id, delta) {
  const item = state.enquiryList.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.enquiryList = state.enquiryList.filter(x => x.id !== id);
  saveEnquiryList();
  renderEnquiryDrawer();
}

function removeFromEnquiryList(id) {
  state.enquiryList = state.enquiryList.filter(x => x.id !== id);
  saveEnquiryList();
  renderEnquiryDrawer();
}

function renderEnquiryDrawer() {
  const badge = document.getElementById('quoteCartBadge');
  const body = document.getElementById('quoteDrawerBody');
  const totalCount = state.enquiryList.reduce((acc, i) => acc + (i.qty || 1), 0);
  if (badge) badge.textContent = String(totalCount);
  if (!body) return;

  if (state.enquiryList.length === 0) {
    body.innerHTML = '<p style="text-align:center;color:#64748B;padding:2rem 1rem;">Your enquiry list is empty. Add products to send a combined WhatsApp enquiry.</p>';
    return;
  }

  body.innerHTML = state.enquiryList.map(item => `
    <div class="drawer-item">
      <img src="${escapeHtml(item.image || 'assets/images/siva-logo.jpg')}" alt="${escapeHtml(item.name)}" class="drawer-item-img">
      <div style="flex:1;">
        <div class="drawer-item-title">${escapeHtml(item.name)}</div>
        <div class="drawer-item-price">${formatCurrency(item.price) || 'Contact for Price'}</div>
        <div style="display:flex;align-items:center;gap:0.5rem;margin-top:0.3rem;">
          <button onclick="updateEnquiryQty('${escapeHtml(item.id)}', -1)" style="width:24px;height:24px;background:#F1F5F9;border-radius:6px;font-weight:800;">-</button>
          <span style="font-size:0.85rem;font-weight:700;">${item.qty}</span>
          <button onclick="updateEnquiryQty('${escapeHtml(item.id)}', 1)" style="width:24px;height:24px;background:#F1F5F9;border-radius:6px;font-weight:800;">+</button>
        </div>
      </div>
      <button class="btn-remove-item" onclick="removeFromEnquiryList('${escapeHtml(item.id)}')" title="Remove">✕</button>
    </div>
  `).join('');
}

function sendCombinedWhatsappEnquiry() {
  if (state.enquiryList.length === 0) {
    showToast('Please add at least one product first.');
    return;
  }
  const biz = state.settings?.businessName || 'Siva Electronics & Home Appliances';
  const lines = [`Hello ${biz},`, '', 'I would like to enquire about the following products:', ''];
  state.enquiryList.forEach((item, idx) => {
    const p = formatCurrency(item.price);
    lines.push(`${idx + 1}. ${item.name} (ID: ${item.id}) — Qty: ${item.qty}${p ? ` — ${p}` : ''}`);
  });
  lines.push('', 'Please confirm availability and best showroom offer.');
  const url = `https://wa.me/${getWhatsappNumber()}?text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(url, '_blank', 'noopener');
}

function toggleQuoteDrawer() {
  document.getElementById('quoteDrawerOverlay')?.classList.toggle('active');
}

function toggleMobileMenu() {
  document.getElementById('mobileNavDrawer')?.classList.toggle('open');
}

function showToast(msg) {
  const wrap = document.getElementById('toastContainer');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function bindStaticEvents() {
  ['headerSearchInput', 'mobileSearchInput', 'filterSearchInput'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', e => {
        state.searchQuery = e.target.value;
        state.visibleCount = state.pageSize;
        renderProducts();
      });
    }
  });

  document.getElementById('filterCategory')?.addEventListener('change', e => {
    filterByCategory(e.target.value);
  });
  document.getElementById('filterSubcategory')?.addEventListener('change', e => {
    state.activeSubcategory = e.target.value;
    state.visibleCount = state.pageSize;
    renderProducts();
  });
  document.getElementById('filterBrand')?.addEventListener('change', e => {
    state.activeBrand = e.target.value;
    state.visibleCount = state.pageSize;
    renderProducts();
  });
  document.getElementById('filterMinPrice')?.addEventListener('input', e => {
    state.minPrice = e.target.value;
    state.visibleCount = state.pageSize;
    renderProducts();
  });
  document.getElementById('filterMaxPrice')?.addEventListener('input', e => {
    state.maxPrice = e.target.value;
    state.visibleCount = state.pageSize;
    renderProducts();
  });
  document.getElementById('filterOffersOnly')?.addEventListener('change', e => {
    state.offersOnly = e.target.checked;
    state.visibleCount = state.pageSize;
    renderProducts();
  });
  document.getElementById('filterAvailability')?.addEventListener('change', e => {
    state.availability = e.target.value;
    state.visibleCount = state.pageSize;
    renderProducts();
  });
  document.getElementById('sortSelect')?.addEventListener('change', e => {
    state.sortBy = e.target.value;
    renderProducts();
  });

  document.getElementById('productModal')?.addEventListener('click', e => {
    if (e.target.id === 'productModal') closeProductModal();
  });
  document.getElementById('galleryLightbox')?.addEventListener('click', e => {
    if (e.target.id === 'galleryLightbox') closeLightbox();
  });
}

function showOffersOnly() {
  state.activeCategory = 'all';
  state.activeSubcategory = 'all';
  state.activeBrand = 'all';
  const hasAnyOffer = state.products.some(p =>
    calcDiscount(p.originalPrice, p.offerPrice ?? p.price) > 0 || productHasBrandRateOffer(p.id)
  );
  if (!hasAnyOffer) {
    state.offersOnly = false;
    state.visibleCount = state.pageSize;
    renderProducts();
    showToast('Tap any product collection below to view latest showroom offers!');
  } else {
    state.offersOnly = true;
    state.visibleCount = state.pageSize;
    renderProducts();
  }
  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

window.filterByCategory = filterByCategory;
window.showOffersOnly = showOffersOnly;
window.setHeroSlide = setHeroSlide;
window.resetFilters = resetFilters;
window.loadMoreProducts = loadMoreProducts;
window.selectBrandFilter = selectBrandFilter;
window.setGallerySection = setGallerySection;
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;
window.stepLightbox = stepLightbox;
window.openProductQuickView = openProductQuickView;
window.openTvBrandExplorer = openTvBrandExplorer;
window.openFridgeBrandExplorer = openFridgeBrandExplorer;
window.openAcBrandExplorer = openAcBrandExplorer;
window.openMixerBrandExplorer = openMixerBrandExplorer;
window.openGasStoveBrandExplorer = openGasStoveBrandExplorer;
window.openWasherBrandExplorer = openWasherBrandExplorer;
window.openCookerBrandExplorer = openCookerBrandExplorer;
window.openWetGrinderBrandExplorer = openWetGrinderBrandExplorer;
window.openCommercialGrinderBrandExplorer = openCommercialGrinderBrandExplorer;
window.openCoolerBrandExplorer = openCoolerBrandExplorer;
window.openFanBrandExplorer = openFanBrandExplorer;
window.openCeilingFanBrandExplorer = openCeilingFanBrandExplorer;
window.openMicrowaveBrandExplorer = openMicrowaveBrandExplorer;
window.openVesselsExplorer = openVesselsExplorer;
window.openFurnitureExplorer = openFurnitureExplorer;
window.closeProductModal = closeProductModal;
window.addToEnquiryList = addToEnquiryList;
window.updateEnquiryQty = updateEnquiryQty;
window.removeFromEnquiryList = removeFromEnquiryList;
window.sendCombinedWhatsappEnquiry = sendCombinedWhatsappEnquiry;
window.toggleQuoteDrawer = toggleQuoteDrawer;
window.toggleMobileMenu = toggleMobileMenu;
