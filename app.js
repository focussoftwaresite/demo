// Auth
const VALID_USER = { username: 'focus', password: 'focus' };
let isLoggedIn = false;
let cart = [];

const CAT_CLASS = {
  'Office Supplies': 'cat-office',
  'Stationery':      'cat-stationery',
  'Storage':         'cat-storage',
  'Cleaning':        'cat-cleaning',
  'Technology':      'cat-technology',
  'Furniture':       'cat-furniture',
  'Packaging':       'cat-packaging',
};

const products = [
  {
    id: 1, category: 'Office Supplies', name: 'Premium A4 Copy Paper', icon: '📄', sku: 'SKU-0041',
    desc: 'High-quality 80gsm A4 paper, ideal for everyday office printing and copying.',
    retail: 12.99, trade: 7.99,
    bulk: [{ min: 1, max: 9, price: 7.99 }, { min: 10, max: 24, price: 6.99 }, { min: 25, max: null, price: 5.99 }],
    minOrder: 5, unit: 'ream'
  },
  {
    id: 2, category: 'Stationery', name: 'Executive Ballpoint Pens (Box of 50)', icon: '✒️', sku: 'SKU-0087',
    desc: 'Smooth-writing ballpoint pens with ergonomic grip, available in blue and black.',
    retail: 24.99, trade: 14.99,
    bulk: [{ min: 1, max: 9, price: 14.99 }, { min: 10, max: 24, price: 12.49 }, { min: 25, max: null, price: 9.99 }],
    minOrder: 2, unit: 'box'
  },
  {
    id: 3, category: 'Storage', name: 'Lever Arch Files (Pack of 10)', icon: '🗂️', sku: 'SKU-0112',
    desc: 'Heavy-duty A4 lever arch files with 70mm spine capacity and metal mechanism.',
    retail: 34.99, trade: 21.99,
    bulk: [{ min: 1, max: 9, price: 21.99 }, { min: 10, max: 24, price: 18.99 }, { min: 25, max: null, price: 15.49 }],
    minOrder: 2, unit: 'pack'
  },
  {
    id: 4, category: 'Cleaning', name: 'Anti-Bacterial Surface Wipes (×200)', icon: '🧹', sku: 'SKU-0203',
    desc: 'Hospital-grade anti-bacterial wipes for desk surfaces, keyboards, and shared equipment.',
    retail: 9.99, trade: 5.49,
    bulk: [{ min: 1, max: 9, price: 5.49 }, { min: 10, max: 49, price: 4.49 }, { min: 50, max: null, price: 3.49 }],
    minOrder: 10, unit: 'pack'
  },
  {
    id: 5, category: 'Technology', name: 'USB-C Hub 7-in-1', icon: '🔌', sku: 'SKU-0334',
    desc: 'Compact 7-in-1 USB-C hub with HDMI 4K, 3× USB 3.0, SD card reader, and 100W PD.',
    retail: 49.99, trade: 29.99,
    bulk: [{ min: 1, max: 4, price: 29.99 }, { min: 5, max: 19, price: 25.99 }, { min: 20, max: null, price: 21.99 }],
    minOrder: 1, unit: 'unit'
  },
  {
    id: 6, category: 'Furniture', name: 'Ergonomic Desk Mat (90×45cm)', icon: '🖥️', sku: 'SKU-0415',
    desc: 'Large non-slip desk mat with cable management groove, protects desks from scratches.',
    retail: 29.99, trade: 17.99,
    bulk: [{ min: 1, max: 9, price: 17.99 }, { min: 10, max: 24, price: 14.99 }, { min: 25, max: null, price: 11.99 }],
    minOrder: 1, unit: 'mat'
  },
  {
    id: 7, category: 'Packaging', name: 'Bubble Wrap Roll (50m)', icon: '📦', sku: 'SKU-0521',
    desc: 'Premium 50m × 300mm small bubble wrap roll for fragile item protection during shipping.',
    retail: 19.99, trade: 10.99,
    bulk: [{ min: 1, max: 9, price: 10.99 }, { min: 10, max: 24, price: 8.99 }, { min: 25, max: null, price: 6.99 }],
    minOrder: 5, unit: 'roll'
  },
  {
    id: 8, category: 'Stationery', name: 'Whiteboard Markers — Assorted 48pk', icon: '🖊️', sku: 'SKU-0089',
    desc: 'Dry-erase chisel tip whiteboard markers in 4 colours, low-odour ink, easy to clean.',
    retail: 39.99, trade: 22.99,
    bulk: [{ min: 1, max: 9, price: 22.99 }, { min: 10, max: 24, price: 18.99 }, { min: 25, max: null, price: 14.99 }],
    minOrder: 2, unit: 'pack'
  },
];

// ─── HELPERS ──────────────────────────────────────────
function getBulkPrice(product, qty) {
  const tiers = product.bulk;
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (qty >= tiers[i].min) return tiers[i].price;
  }
  return tiers[0].price;
}

function fmt(n) { return `£${n.toFixed(2)}`; }

function catClass(cat) { return CAT_CLASS[cat] || 'cat-default'; }

// ─── RENDER PRODUCTS ──────────────────────────────────
function renderProducts(filterCat) {
  const grid = document.getElementById('productsGrid');
  const filtered = filterCat === 'All' ? products : products.filter(p => p.category === filterCat);

  grid.innerHTML = filtered.map(p => {
    const savingPct = Math.round((1 - p.trade / p.retail) * 100);

    const bulkRows = p.bulk.map((t, i) => {
      const range = t.max ? `${t.min}–${t.max} ${p.unit}s` : `${t.min}+ ${p.unit}s`;
      const isBest = i === p.bulk.length - 1;
      return `
        <div class="bulk-tier">
          <span class="tier-qty">${range}</span>
          <span class="tier-price">${fmt(t.price)} each</span>
          ${isBest ? '<span class="tier-badge">Best</span>' : ''}
        </div>`;
    }).join('');

    const tradeBlock = isLoggedIn ? `
      <div class="trade-price visible" id="trade-${p.id}">
        ${fmt(p.trade)}
        <span class="trade-tag">−${savingPct}% Trade</span>
      </div>` : `
      <div class="trade-price" id="trade-${p.id}">
        ${fmt(p.trade)}<span class="trade-tag">−${savingPct}% Trade</span>
      </div>`;

    const cardControls = isLoggedIn ? `
      <div class="min-order visible" id="min-${p.id}">Min. order: ${p.minOrder} ${p.unit}${p.minOrder > 1 ? 's' : ''}</div>
      <div class="qty-row" id="qtyrow-${p.id}">
        <span class="qty-label">Qty</span>
        <input type="number" class="qty-input" id="qty-${p.id}" value="${p.minOrder}" min="${p.minOrder}" step="1">
      </div>
      <button class="btn-add" onclick="addToCart(${p.id})">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Add to Order
      </button>` : `
      <div class="min-order" id="min-${p.id}">Min. order: ${p.minOrder} ${p.unit}${p.minOrder > 1 ? 's' : ''}</div>
      <button class="btn-login-cta" onclick="openLogin()">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
        Login for Trade Price
      </button>`;

    return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-image ${catClass(p.category)}">${p.icon}</div>
      <div class="product-body">
        <div class="product-meta">
          <div class="product-category">${p.category}</div>
          <div class="sku-badge">${p.sku}</div>
        </div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>

        <div class="price-block">
          <div class="price-row">
            <div class="retail-price ${isLoggedIn ? 'crossed' : ''}" id="retail-${p.id}">${fmt(p.retail)}</div>
          </div>
          ${tradeBlock}
        </div>

        <div class="bulk-tiers ${isLoggedIn ? 'visible' : ''}" id="bulk-${p.id}">
          <div class="bulk-tiers-header">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            <span>Bulk Pricing</span>
          </div>
          ${bulkRows}
        </div>

        <div class="card-controls">
          ${cardControls}
        </div>
      </div>
    </div>`;
  }).join('');
}

// ─── FILTERS ──────────────────────────────────────────
function initFilters() {
  const cats = ['All', ...new Set(products.map(p => p.category))];
  const tabsEl = document.getElementById('filterTabs');
  tabsEl.innerHTML = cats.map((c, i) =>
    `<button class="filter-tab ${i === 0 ? 'active' : ''}" onclick="filterProducts('${c}', this)">${c}</button>`
  ).join('');
}

function filterProducts(cat, el) {
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  renderProducts(cat);
}

function getActiveFilter() {
  const active = document.querySelector('.filter-tab.active');
  return active ? active.textContent : 'All';
}

// ─── CART ─────────────────────────────────────────────
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const qtyInput = document.getElementById(`qty-${productId}`);
  const qty = parseInt(qtyInput.value);

  if (isNaN(qty) || qty < product.minOrder) {
    showToast(`Minimum order is ${product.minOrder} ${product.unit}(s)`, 'error');
    qtyInput.value = product.minOrder;
    return;
  }

  const unitPrice = getBulkPrice(product, qty);
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.qty += qty;
    existing.unitPrice = getBulkPrice(product, existing.qty);
  } else {
    cart.push({ id: productId, name: product.name, icon: product.icon, qty, unitPrice, retail: product.retail });
  }

  updateCartUI();
  showToast(`Added ${qty}× ${product.name}`, 'success');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartUI();
}

function updateCartUI() {
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const countEl = document.getElementById('cartCount');
  countEl.textContent = totalItems;
  totalItems > 0 ? countEl.classList.add('visible') : countEl.classList.remove('visible');

  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');

  if (cart.length === 0) {
    itemsEl.innerHTML = '';
    emptyEl.style.display = 'block';
  } else {
    emptyEl.style.display = 'none';
    itemsEl.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-icon">${item.icon}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${fmt(item.unitPrice)} × ${item.qty}</div>
        </div>
        <div class="cart-item-total">${fmt(item.unitPrice * item.qty)}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${item.id})" title="Remove">✕</button>
      </div>
    `).join('');
  }

  const total = cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const retailTotal = cart.reduce((s, i) => s + i.retail * i.qty, 0);
  const savings = retailTotal - total;

  document.getElementById('cartTotal').textContent = fmt(total);

  const savingsEl = document.getElementById('cartSavings');
  const savingsText = document.getElementById('cartSavingsText');
  if (savings > 0.005) {
    savingsText.textContent = `Saving ${fmt(savings)} vs. retail prices`;
    savingsEl.classList.add('visible');
  } else {
    savingsEl.classList.remove('visible');
  }
}

// ─── AUTH ─────────────────────────────────────────────
function openLogin() {
  document.getElementById('loginModal').classList.add('open');
  document.getElementById('loginError').classList.remove('visible');
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  setTimeout(() => document.getElementById('loginUsername').focus(), 100);
}

function closeLogin() {
  document.getElementById('loginModal').classList.remove('open');
}

function doLogin(e) {
  e.preventDefault();
  const user = document.getElementById('loginUsername').value.trim();
  const pass = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');

  if (user === VALID_USER.username && pass === VALID_USER.password) {
    isLoggedIn = true;
    closeLogin();
    updateAuthUI();
    renderProducts(getActiveFilter());
    showToast('Welcome back — trade prices are now active', 'success');
  } else {
    errEl.classList.add('visible');
    document.getElementById('loginPassword').value = '';
    document.getElementById('loginPassword').focus();
  }
}

function doLogout() {
  isLoggedIn = false;
  cart = [];
  updateCartUI();
  updateAuthUI();
  renderProducts(getActiveFilter());
  showToast('You have been signed out', 'success');
}

function updateAuthUI() {
  const loginBtn   = document.getElementById('loginBtn');
  const logoutBtn  = document.getElementById('logoutBtn');
  const tradeBadge = document.getElementById('tradeBadge');
  const tradeBar   = document.getElementById('tradeInfoBar');
  const cartWrap   = document.getElementById('cartBtnWrap');

  const dashboardBtn = document.getElementById('dashboardBtn');

  if (isLoggedIn) {
    loginBtn.style.display  = 'none';
    logoutBtn.style.display = 'inline-flex';
    tradeBadge.classList.add('visible');
    tradeBar.classList.add('visible');
    cartWrap.style.display  = 'inline-block';
    if (dashboardBtn) dashboardBtn.style.display = 'inline-flex';
  } else {
    loginBtn.style.display  = 'inline-flex';
    logoutBtn.style.display = 'none';
    tradeBadge.classList.remove('visible');
    tradeBar.classList.remove('visible');
    cartWrap.style.display  = 'none';
    if (dashboardBtn) dashboardBtn.style.display = 'none';
  }
}

// ─── CART SIDEBAR ─────────────────────────────────────
function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
}

// ─── TOAST ────────────────────────────────────────────
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type}`;
  void toast.offsetWidth;
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => toast.classList.remove('show'), 3200);
}

// ─── CHECKOUT (DEMO) ──────────────────────────────────
function doCheckout() {
  if (cart.length === 0) {
    showToast('Your order is empty', 'error');
    return;
  }
  closeCart();
  cart = [];
  updateCartUI();
  showToast('Order submitted — thank you! (Demo)', 'success');
}

// ─── INIT ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initFilters();
  renderProducts('All');
  updateAuthUI();

  document.getElementById('loginForm').addEventListener('submit', doLogin);

  document.getElementById('loginModal').addEventListener('click', function(e) {
    if (e.target === this) closeLogin();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeLogin();
      closeCart();
    }
  });
});
