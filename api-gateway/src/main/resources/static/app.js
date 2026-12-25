(() => {
  const FALLBACK_IMG = '/images/laptop-dell.jpg';

  const state = {
    products: [],
    filtered: [],
    category: 'All',
    search: '',
    sort: 'featured',
    cart: loadJson('cartnest_cart', []),
    user: loadJson('cartnest_user', null),
    orders: [],
    pendingDeleteId: null,
    activeProduct: null,
    activeQty: 1,
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveState() {
    localStorage.setItem('cartnest_cart', JSON.stringify(state.cart));
    if (state.user) {
      localStorage.setItem('cartnest_user', JSON.stringify(state.user));
    } else {
      localStorage.removeItem('cartnest_user');
    }
  }

  function formatINR(value) {
    return '₹' + Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function showToast(message, type = 'info') {
    const region = document.getElementById('toast-region');
    const announcer = document.getElementById('aria-announcer');
    const toast = document.createElement('div');
    toast.className = `toast is-${type}`;
    toast.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" aria-label="Dismiss">×</button>`;
    toast.querySelector('button').addEventListener('click', () => toast.remove());
    region.appendChild(toast);
    announcer.textContent = message;

    setTimeout(() => {
      if (!toast.contains(document.activeElement)) {
        toast.remove();
      }
    }, 4000);
  }

  async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    if (res.status === 204) return null;
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { error: text };
    }
    if (!res.ok) {
      const msg = (data && data.error) || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data;
  }

  // Fallback light dismiss for <dialog closedby="any"> on older browsers
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    });
  }

  // View switching
  function switchView(name) {
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.hidden = sec.id !== `view-${name}`;
    });
    document.querySelectorAll('.nav-link').forEach((btn) => {
      const active = btn.dataset.view === name;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (name === 'orders') loadOrders();
    if (name === 'manage') {
      renderManageProducts();
      loadManageUsers();
      checkServicesHealth();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Products
  async function loadProducts() {
    try {
      state.products = await api('/api/products');
      applyFilters();
      if (!document.getElementById('view-manage').hidden) {
        renderManageProducts();
      }
    } catch (err) {
      const grid = document.getElementById('product-grid');
      grid.innerHTML = `<div class="empty-state"><h2>Could not load products</h2><p>${escapeHtml(err.message)}. Make sure Product Service is running on port 8081.</p></div>`;
      document.getElementById('result-count').textContent = 'Offline';
    }
  }

  function applyFilters() {
    let items = [...state.products];
    if (state.category !== 'All') {
      items = items.filter((p) => (p.category || '').toLowerCase() === state.category.toLowerCase());
    }
    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      items = items.filter((p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    }

    if (state.sort === 'price-asc') items.sort((a, b) => a.price - b.price);
    if (state.sort === 'price-desc') items.sort((a, b) => b.price - a.price);
    if (state.sort === 'name-asc') items.sort((a, b) => a.name.localeCompare(b.name));

    state.filtered = items;
    renderProducts();
  }

  function stockBadge(qty) {
    if (qty <= 0) return '<span class="stock-badge stock-out">Out of stock</span>';
    if (qty <= 5) return `<span class="stock-badge stock-low">Only ${qty} left</span>`;
    return '<span class="stock-badge stock-in">In stock</span>';
  }

  function renderProducts() {
    const grid = document.getElementById('product-grid');
    const count = document.getElementById('result-count');
    count.textContent = `${state.filtered.length} product${state.filtered.length === 1 ? '' : 's'}`;

    if (state.filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state"><h2>No matching products</h2><p>Try another search term or switch back to All categories.</p></div>`;
      return;
    }

    grid.innerHTML = state.filtered.map((p) => {
      const img = p.imageUrl || FALLBACK_IMG;
      return `
        <article class="product-card">
          <button type="button" class="card-image-btn" data-open-product="${p.id}" aria-label="View details for ${escapeHtml(p.name)}">
            <img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='${FALLBACK_IMG}'">
          </button>
          <div class="card-body">
            <div class="card-meta-row">
              <span class="card-category">${escapeHtml(p.category || 'Electronics')}</span>
              ${stockBadge(p.quantity)}
            </div>
            <button type="button" class="card-title-btn" data-open-product="${p.id}">${escapeHtml(p.name)}</button>
            <p class="card-desc">${escapeHtml(p.description || '')}</p>
          </div>
          <div class="card-footer">
            <span class="card-price">${formatINR(p.price)}</span>
            <button type="button" class="btn btn-primary btn-sm" data-add-cart="${p.id}" ${p.quantity <= 0 ? 'disabled' : ''}>
              ${p.quantity <= 0 ? 'Sold out' : 'Add to bag'}
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function openProductDetail(id) {
    const p = state.products.find((item) => item.id === Number(id));
    if (!p) return;
    state.activeProduct = p;
    state.activeQty = 1;

    document.getElementById('pd-img').src = p.imageUrl || FALLBACK_IMG;
    document.getElementById('pd-img').alt = p.name;
    document.getElementById('pd-category').textContent = p.category || 'Electronics';
    document.getElementById('pd-title').textContent = p.name;
    document.getElementById('pd-price').textContent = formatINR(p.price);
    document.getElementById('pd-desc').textContent = p.description || 'No description added yet.';
    document.getElementById('pd-stock').textContent = p.quantity > 0
      ? `${p.quantity} available in stock`
      : 'Currently out of stock';
    document.getElementById('pd-qty-val').textContent = '1';
    document.getElementById('pd-add-btn').disabled = p.quantity <= 0;

    document.getElementById('product-dialog').showModal();
  }

  // Cart
  function addToCart(productId, qty = 1) {
    const p = state.products.find((item) => item.id === Number(productId));
    if (!p || p.quantity <= 0) return;

    const existing = state.cart.find((item) => item.productId === p.id);
    if (existing) {
      const next = Math.min(p.quantity, existing.quantity + qty);
      if (next === existing.quantity) {
        showToast(`Maximum available stock (${p.quantity}) reached`, 'error');
        return;
      }
      existing.quantity = next;
    } else {
      state.cart.push({
        productId: p.id,
        name: p.name,
        price: p.price,
        imageUrl: p.imageUrl || FALLBACK_IMG,
        quantity: Math.min(p.quantity, qty),
      });
    }
    saveState();
    updateCartBadge();
    showToast(`Added ${p.name} to your bag`, 'success');
  }

  function updateCartBadge() {
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = String(totalItems);
  }

  function renderCart() {
    const body = document.getElementById('cart-body');
    const form = document.getElementById('checkout-form');

    if (state.cart.length === 0) {
      body.innerHTML = `<div class="empty-state"><h2>Your bag is empty</h2><p>Browse our products and add something you like.</p></div>`;
      form.hidden = true;
      return;
    }

    form.hidden = false;
    body.innerHTML = state.cart.map((item) => `
      <div class="cart-item">
        <img src="${escapeHtml(item.imageUrl || FALLBACK_IMG)}" alt="${escapeHtml(item.name)}" onerror="this.src='${FALLBACK_IMG}'">
        <div>
          <div class="cart-item-title">${escapeHtml(item.name)}</div>
          <div class="cart-item-price">${formatINR(item.price)} each</div>
        </div>
        <div class="cart-item-controls">
          <div class="qty-stepper">
            <button type="button" data-cart-dec="${item.productId}" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-inc="${item.productId}" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="remove-link" data-cart-remove="${item.productId}">Remove</button>
        </div>
      </div>
    `).join('');

    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shipping = subtotal >= 1500 ? 0 : 99;
    const total = subtotal + shipping;
    document.getElementById('cart-subtotal').textContent = formatINR(subtotal);
    document.getElementById('cart-shipping').textContent = shipping === 0 ? 'Free' : formatINR(shipping);
    document.getElementById('cart-total').textContent = formatINR(total);
    document.getElementById('place-order-btn').textContent = `Place order · ${formatINR(total)}`;

    const addrInput = document.getElementById('checkout-address');
    if (!addrInput.value && state.user && state.user.address) {
      addrInput.value = state.user.address;
    }
  }

  async function handleCheckout(e) {
    e.preventDefault();
    if (!state.user) {
      document.getElementById('cart-dialog').close();
      openAuthDialog('login');
      showToast('Please sign in first to place your order', 'error');
      return;
    }

    const address = document.getElementById('checkout-address').value.trim();
    const methodEl = document.querySelector('input[name="paymentMethod"]:checked');
    const paymentMethod = methodEl ? methodEl.value : 'UPI';
    const submitBtn = document.getElementById('place-order-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing order...';

    try {
      for (const item of state.cart) {
        await api('/api/orders', {
          method: 'POST',
          body: JSON.stringify({
            userId: state.user.id,
            productId: item.productId,
            quantity: item.quantity,
            shippingAddress: address,
            paymentMethod,
          }),
        });
      }
      state.cart = [];
      saveState();
      updateCartBadge();
      document.getElementById('cart-dialog').close();
      await loadProducts();
      showToast('Order placed and payment recorded successfully!', 'success');
      switchView('orders');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      renderCart();
    }
  }

  // Auth
  function updateAccountUI() {
    const label = document.getElementById('account-label');
    label.textContent = state.user ? state.user.name.split(' ')[0] : 'Sign in';
  }

  function openAuthDialog(tab = 'login') {
    const dialog = document.getElementById('auth-dialog');
    const tabs = dialog.querySelector('.auth-tabs');
    const loginForm = document.getElementById('login-form');
    const regForm = document.getElementById('register-form');
    const signedInPanel = document.getElementById('signed-in-panel');

    document.getElementById('login-error').hidden = true;
    document.getElementById('register-error').hidden = true;

    if (state.user) {
      document.getElementById('auth-title').textContent = 'Your account';
      tabs.hidden = true;
      loginForm.hidden = true;
      regForm.hidden = true;
      signedInPanel.hidden = false;
      document.getElementById('signed-in-summary').innerHTML =
        `<strong>${escapeHtml(state.user.name)}</strong><br>` +
        `${escapeHtml(state.user.email)}<br>` +
        `Role: ${escapeHtml(state.user.role || 'CUSTOMER')}<br>` +
        `Address: ${escapeHtml(state.user.address || 'Not saved yet')}`;
    } else {
      document.getElementById('auth-title').textContent = 'Welcome to CartNest';
      tabs.hidden = false;
      signedInPanel.hidden = true;
      setAuthTab(tab);
    }
    dialog.showModal();
  }

  function setAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach((btn) => {
      const active = btn.dataset.authTab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('login-form').hidden = tab !== 'login';
    document.getElementById('register-form').hidden = tab !== 'register';
  }

  // Orders
  async function loadOrders() {
    const container = document.getElementById('orders-container');
    container.innerHTML = `<div class="empty-state"><p>Loading orders...</p></div>`;
    try {
      const orders = await api('/api/orders');
      state.orders = orders;
      if (orders.length === 0) {
        container.innerHTML = `<div class="empty-state"><h2>No orders placed yet</h2><p>Add an item to your bag and check out to see orders and payment refs here.</p></div>`;
        return;
      }

      const cards = await Promise.all(orders.map(async (order) => {
        let paymentInfo = '';
        try {
          const pay = await api(`/api/payments/order/${order.id}`);
          paymentInfo = `Payment: <strong>${escapeHtml(pay.paymentMethod)}</strong> · Ref <code>${escapeHtml(pay.transactionRef)}</code> (${escapeHtml(pay.status)})`;
        } catch {
          paymentInfo = order.paymentId ? `Payment ID #${order.paymentId}` : 'Payment pending';
        }
        const dateStr = order.orderDate
          ? new Date(order.orderDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
          : '';

        return `
          <article class="order-card">
            <div>
              <div class="order-top">
                <span class="order-id">Order #${order.id} — ${escapeHtml(order.productName)} × ${order.quantity}</span>
                <span class="status-badge status-${escapeHtml(order.status)}">${escapeHtml(order.status)}</span>
              </div>
              <p class="order-meta">Customer: ${escapeHtml(order.customerName || ('User #' + order.userId))} · ${escapeHtml(dateStr)}</p>
              <p class="order-meta">Ship to: ${escapeHtml(order.shippingAddress || '—')}</p>
              <p class="order-meta">${paymentInfo}</p>
            </div>
            <div class="order-right">
              <div class="order-amount">${formatINR(order.totalAmount)}</div>
              <select class="sort-select" id="order-status-${order.id}" name="status" aria-label="Update order status" data-order-status="${order.id}">
                ${['PENDING', 'CONFIRMED', 'PLACED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) =>
                  `<option value="${st}" ${st === order.status ? 'selected' : ''}>${st}</option>`
                ).join('')}
              </select>
            </div>
          </article>
        `;
      }));

      container.innerHTML = cards.join('');
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><h2>Unable to fetch orders</h2><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  // Manage tab
  function renderManageProducts() {
    const tbody = document.getElementById('manage-products-body');
    if (state.products.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6">No products found. Click "Add product" to create one.</td></tr>`;
      return;
    }
    tbody.innerHTML = state.products.map((p) => `
      <tr>
        <td>#${p.id}</td>
        <td>
          <div class="table-product">
            <img class="table-thumb" src="${escapeHtml(p.imageUrl || FALLBACK_IMG)}" alt="" onerror="this.src='${FALLBACK_IMG}'">
            <span>${escapeHtml(p.name)}</span>
          </div>
        </td>
        <td>${escapeHtml(p.category || 'Electronics')}</td>
        <td>${formatINR(p.price)}</td>
        <td>${stockBadge(p.quantity)} (${p.quantity})</td>
        <td class="text-right">
          <div class="row-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-product="${p.id}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-delete-product="${p.id}">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  async function loadManageUsers() {
    const tbody = document.getElementById('manage-users-body');
    try {
      const users = await api('/api/users');
      if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5">No users registered yet.</td></tr>`;
        return;
      }
      tbody.innerHTML = users.map((u) => `
        <tr>
          <td>#${u.id}</td>
          <td>${escapeHtml(u.name)}</td>
          <td>${escapeHtml(u.email)}</td>
          <td>${escapeHtml(u.phone || '—')}</td>
          <td><span class="status-badge">${escapeHtml(u.role || 'CUSTOMER')}</span></td>
        </tr>
      `).join('');
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="5">Could not load users: ${escapeHtml(err.message)}</td></tr>`;
    }
  }

  async function checkServicesHealth() {
    const gatewayItem = document.querySelector('#service-health [data-svc="gateway"]');
    const gwLabel = document.getElementById('gw-health-label');
    if (gwLabel) {
      gwLabel.textContent = `API Gateway (:${window.location.port || '80'})`;
    }
    gatewayItem.classList.add('is-up');
    const checks = [
      ['products', '/api/products'],
      ['users', '/api/users'],
      ['orders', '/api/orders'],
      ['payments', '/api/payments'],
    ];
    for (const [key, url] of checks) {
      const el = document.querySelector(`#service-health [data-svc="${key}"]`);
      if (!el) continue;
      el.classList.remove('is-up', 'is-down');
      try {
        await api(url);
        el.classList.add('is-up');
      } catch {
        el.classList.add('is-down');
      }
    }
  }

  function openProductForm(product = null) {
    document.getElementById('pf-error').hidden = true;
    document.getElementById('pf-title').textContent = product ? 'Edit product' : 'Add product';
    document.getElementById('pf-id').value = product ? product.id : '';
    document.getElementById('pf-name').value = product ? product.name : '';
    document.getElementById('pf-category').value = product ? (product.category || 'Electronics') : 'Laptops';
    document.getElementById('pf-price').value = product ? product.price : '';
    document.getElementById('pf-qty').value = product ? product.quantity : '';
    document.getElementById('pf-img').value = product ? (product.imageUrl || '') : '';
    document.getElementById('pf-desc').value = product ? (product.description || '') : '';
    document.getElementById('product-form-dialog').showModal();
  }

  // Event wiring
  document.getElementById('brand-home').addEventListener('click', (e) => {
    e.preventDefault();
    switchView('shop');
  });

  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-jump-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.jumpView));
  });

  document.getElementById('hero-browse-btn').addEventListener('click', () => {
    document.getElementById('catalog-section').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.search = document.getElementById('search-input').value;
    switchView('shop');
    applyFilters();
  });

  document.getElementById('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    applyFilters();
  });

  document.getElementById('category-pills').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    state.category = btn.dataset.category;
    document.querySelectorAll('.pill').forEach((p) => p.classList.toggle('is-active', p === btn));
    applyFilters();
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value;
    applyFilters();
  });

  document.getElementById('product-grid').addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-product]');
    if (openBtn) {
      openProductDetail(openBtn.dataset.openProduct);
      return;
    }
    const addBtn = e.target.closest('[data-add-cart]');
    if (addBtn) {
      addToCart(addBtn.dataset.addCart, 1);
    }
  });

  document.getElementById('pd-qty-minus').addEventListener('click', () => {
    state.activeQty = Math.max(1, state.activeQty - 1);
    document.getElementById('pd-qty-val').textContent = String(state.activeQty);
  });

  document.getElementById('pd-qty-plus').addEventListener('click', () => {
    const max = state.activeProduct ? state.activeProduct.quantity : 1;
    state.activeQty = Math.min(max, state.activeQty + 1);
    document.getElementById('pd-qty-val').textContent = String(state.activeQty);
  });

  document.getElementById('pd-add-btn').addEventListener('click', () => {
    if (!state.activeProduct) return;
    addToCart(state.activeProduct.id, state.activeQty);
    document.getElementById('product-dialog').close();
  });

  document.getElementById('cart-btn').addEventListener('click', () => {
    renderCart();
    document.getElementById('cart-dialog').showModal();
  });

  document.getElementById('cart-body').addEventListener('click', (e) => {
    const dec = e.target.closest('[data-cart-dec]');
    const inc = e.target.closest('[data-cart-inc]');
    const rem = e.target.closest('[data-cart-remove]');

    if (dec) {
      const id = Number(dec.dataset.cartDec);
      const item = state.cart.find((i) => i.productId === id);
      if (item) {
        item.quantity -= 1;
        if (item.quantity <= 0) state.cart = state.cart.filter((i) => i.productId !== id);
      }
    } else if (inc) {
      const id = Number(inc.dataset.cartInc);
      const item = state.cart.find((i) => i.productId === id);
      const prod = state.products.find((p) => p.id === id);
      if (item && (!prod || item.quantity < prod.quantity)) {
        item.quantity += 1;
      } else {
        showToast('No more stock available for this item', 'error');
      }
    } else if (rem) {
      const id = Number(rem.dataset.cartRemove);
      state.cart = state.cart.filter((i) => i.productId !== id);
    } else {
      return;
    }
    saveState();
    updateCartBadge();
    renderCart();
  });

  document.getElementById('checkout-form').addEventListener('submit', handleCheckout);
  document.getElementById('account-btn').addEventListener('click', () => openAuthDialog('login'));

  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => setAuthTab(tab.dataset.authTab));
  });

  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePw);
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-pressed', String(!showing));
      btn.textContent = showing ? 'Show' : 'Hide';
    });
  });

  document.getElementById('demo-fill-btn').addEventListener('click', () => {
    document.getElementById('login-email').value = 'aarav.sharma@example.com';
    document.getElementById('login-password').value = 'pass1234';
  });

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    errEl.hidden = true;
    try {
      const user = await api('/api/users/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('login-email').value.trim(),
          password: document.getElementById('login-password').value,
        }),
      });
      state.user = user;
      saveState();
      updateAccountUI();
      document.getElementById('auth-dialog').close();
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });

  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('register-error');
    errEl.hidden = true;
    try {
      const user = await api('/api/users', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('reg-name').value.trim(),
          email: document.getElementById('reg-email').value.trim(),
          password: document.getElementById('reg-password').value,
          phone: document.getElementById('reg-phone').value.trim(),
          address: document.getElementById('reg-address').value.trim(),
        }),
      });
      state.user = user;
      saveState();
      updateAccountUI();
      document.getElementById('auth-dialog').close();
      showToast(`Account created for ${user.name}!`, 'success');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    state.user = null;
    saveState();
    updateAccountUI();
    document.getElementById('auth-dialog').close();
    showToast('Signed out');
  });

  document.getElementById('refresh-orders-btn').addEventListener('click', loadOrders);

  document.getElementById('orders-container').addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-order-status]');
    if (!sel) return;
    const id = sel.dataset.orderStatus;
    try {
      await api(`/api/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: sel.value }),
      });
      showToast(`Order #${id} updated to ${sel.value}`, 'success');
      loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('add-product-btn').addEventListener('click', () => openProductForm(null));

  document.getElementById('manage-products-body').addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-product]');
    const delBtn = e.target.closest('[data-delete-product]');
    if (editBtn) {
      const p = state.products.find((i) => i.id === Number(editBtn.dataset.editProduct));
      if (p) openProductForm(p);
    } else if (delBtn) {
      state.pendingDeleteId = Number(delBtn.dataset.deleteProduct);
      document.getElementById('confirm-dialog').showModal();
    }
  });

  document.getElementById('product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('pf-error');
    errEl.hidden = true;

    const id = document.getElementById('pf-id').value;
    const payload = {
      name: document.getElementById('pf-name').value.trim(),
      category: document.getElementById('pf-category').value,
      price: Number(document.getElementById('pf-price').value),
      quantity: Number(document.getElementById('pf-qty').value),
      imageUrl: document.getElementById('pf-img').value.trim() || FALLBACK_IMG,
      description: document.getElementById('pf-desc').value.trim(),
    };

    try {
      if (id) {
        await api(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Product updated', 'success');
      } else {
        await api('/api/products', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Product added', 'success');
      }
      document.getElementById('product-form-dialog').close();
      await loadProducts();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });

  document.getElementById('confirm-cancel-btn').addEventListener('click', () => {
    state.pendingDeleteId = null;
    document.getElementById('confirm-dialog').close();
  });

  document.getElementById('confirm-ok-btn').addEventListener('click', async () => {
    if (!state.pendingDeleteId) return;
    try {
      await api(`/api/products/${state.pendingDeleteId}`, { method: 'DELETE' });
      showToast('Product deleted', 'success');
      document.getElementById('confirm-dialog').close();
      state.pendingDeleteId = null;
      await loadProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeDialog).close();
    });
  });

  // Boot
  updateAccountUI();
  updateCartBadge();
  loadProducts();
})();
