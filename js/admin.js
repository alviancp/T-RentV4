/* =========================================================
   T-RENT — admin.js (Redesigned)
   Admin dashboard logic: login, sidebar (with collapse),
   dashboard overview with product summary + activity,
   product CRUD with filters, blog CRUD with filters,
   business & pricing settings (organized sections).
   Demo-only auth via localStorage.
   ========================================================= */

(function (global) {
  'use strict';

  const S = global.TrentStorage;
  const U = global.TrentUtils;
  const Settings = global.TrentSettings;

  const DEMO_USER = 'admin';
  const DEMO_PASS = 'admin123';

  const CAT_LABELS = (global.TrentProducts && global.TrentProducts.CAT_LABELS) || {
    ps5: 'PS5', ps4: 'PS4', ps3: 'PS3', controller: 'Controller', game: 'Game'
  };
  const AVAIL_LABELS = (global.TrentProducts && global.TrentProducts.AVAIL_LABELS) || {
    available: 'Tersedia', limited: 'Stok Terbatas', rented: 'Sedang Disewa'
  };

  /* ---------- State ---------- */
  const ui = {
    activePanel: 'dashboard',
    productCategoryFilter: 'all',
    productStatusFilter: 'all',
    blogStatusFilter: 'all'
  };

  /* ---------- Activity logging ---------- */
  function logActivity(type, title) {
    try { S.addActivity(type, title); } catch (e) { /* ignore */ }
  }

  /* ===========================================================
     AUTH
     =========================================================== */
  function login(username, password) {
    if (!username || !password) {
      U.toast('Lengkapi username dan password.', 'warning');
      return false;
    }
    if (username === DEMO_USER && password === DEMO_PASS) {
      S.setAuth({ user: username, at: Date.now() });
      showApp();
      logActivity('login', 'Login ke dashboard admin');
      U.toast('Login berhasil. Selamat datang!', 'success');
      return true;
    }
    U.toast('Username atau password salah.', 'error');
    return false;
  }

  function logout() {
    logActivity('logout', 'Logout dari dashboard admin');
    S.setAuth(null);
    showLogin();
    U.toast('Anda telah keluar.', 'info');
  }

  function showLogin() {
    const login = U.qs('#loginWrap');
    const app = U.qs('#adminApp');
    if (login) login.style.display = '';
    if (app) app.classList.remove('active');
  }

  function showApp() {
    const login = U.qs('#loginWrap');
    const app = U.qs('#adminApp');
    if (login) login.style.display = 'none';
    if (app) app.classList.add('active');
    renderAll();
  }

  function initLogin() {
    const form = U.qs('#loginForm');
    if (!form) return;
    const userInput = U.qs('#loginUser');
    const passInput = U.qs('#loginPass');
    const toggle = U.qs('#togglePass');
    const errUser = U.qs('#errUser');
    const errPass = U.qs('#errPass');

    toggle?.addEventListener('click', () => {
      const isPwd = passInput.type === 'password';
      passInput.type = isPwd ? 'text' : 'password';
      toggle.innerHTML = isPwd
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.9 4.24A9.12 9.12 0 0112 4c5 0 9 4 9 8a8.6 8.6 0 01-3.5 6.6M6.6 6.6A8.6 8.6 0 003 12c0 4 4 8 9 8a8.7 8.7 0 004-1M3 3l18 18"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      errUser.textContent = '';
      errPass.textContent = '';
      let ok = true;
      if (!userInput.value.trim()) { errUser.textContent = 'Username wajib diisi.'; ok = false; }
      if (!passInput.value) { errPass.textContent = 'Password wajib diisi.'; ok = false; }
      if (!ok) return;
      login(userInput.value.trim(), passInput.value);
    });
  }

  /* ===========================================================
     SIDEBAR & NAVIGATION
     =========================================================== */
  function initSidebar() {
    // Panel switching
    U.qsa('.sidebar-link[data-panel]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        switchPanel(link.getAttribute('data-panel'));
        closeMobileSidebar();
      });
    });

    // Logout
    U.qs('#logoutBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      confirmDialog({
        title: 'Keluar dari Dashboard?',
        message: 'Anda akan keluar dari sesi admin demo.',
        confirmLabel: 'Keluar',
        onConfirm: logout
      });
    });

    // Reset data
    U.qs('#resetBtn')?.addEventListener('click', (e) => {
      e.preventDefault();
      confirmDialog({
        title: 'Reset Data Demo?',
        message: 'Semua perubahan produk, blog, pengaturan, harga, dan aktivitas akan dikembalikan ke data awal. Tindakan ini tidak bisa dibatalkan.',
        confirmLabel: 'Reset Sekarang',
        danger: true,
        onConfirm: () => {
          S.resetAll();
          logActivity('reset', 'Reset data demo ke pengaturan awal');
          U.toast('Data demo berhasil direset.', 'success');
          renderAll();
        }
      });
    });

    // Sidebar collapse (desktop)
    U.qs('#sidebarCollapse')?.addEventListener('click', () => {
      const app = U.qs('#adminApp');
      if (app) app.classList.toggle('sidebar-collapsed');
    });

    // Mobile sidebar toggle
    U.qs('#menuToggle')?.addEventListener('click', () => {
      const sidebar = U.qs('.admin-sidebar');
      const backdrop = U.qs('.sidebar-backdrop');
      sidebar?.classList.toggle('open');
      backdrop?.classList.toggle('open');
    });
    U.qs('.sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

    // View all products (dashboard shortcut)
    U.qs('#viewAllProductsBtn')?.addEventListener('click', () => switchPanel('products'));
  }

  function closeMobileSidebar() {
    U.qs('.admin-sidebar')?.classList.remove('open');
    U.qs('.sidebar-backdrop')?.classList.remove('open');
  }

  function switchPanel(name) {
    ui.activePanel = name;
    U.qsa('.sidebar-link[data-panel]').forEach(l => {
      l.classList.toggle('active', l.getAttribute('data-panel') === name);
    });
    U.qsa('.admin-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));

    // Update page title + breadcrumb
    const activeLink = U.qs('.sidebar-link[data-panel="' + name + '"]');
    const title = activeLink ? (activeLink.getAttribute('data-title') || name) : name;
    const titleEl = U.qs('#pageTitle');
    const crumbEl = U.qs('#breadcrumbCurrent');
    if (titleEl) titleEl.textContent = title;
    if (crumbEl) crumbEl.textContent = title;

    // Refresh data on switch
    if (name === 'dashboard') renderDashboard();
    if (name === 'products') renderProductsTable();
    if (name === 'blog') renderBlogTable();
    if (name === 'business') renderBusinessForm();
    if (name === 'pricing') renderPricingForm();
  }

  /* ---------- Current date ---------- */
  function renderCurrentDate() {
    const el = U.qs('#currentDate');
    if (!el) return;
    const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    const months = ['Januari','Februari','Maret','April','Mei','Juni',
                    'Juli','Agustus','September','Oktober','November','Desember'];
    const d = new Date();
    el.textContent = days[d.getDay()] + ', ' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function renderAll() {
    renderDashboard();
    renderProductsTable();
    renderBlogTable();
    renderBusinessForm();
    renderPricingForm();
  }

  /* ===========================================================
     DASHBOARD
     =========================================================== */
  function renderDashboard() {
    const products = S.getProducts();
    const blog = S.getBlog();
    const available = products.filter(p => p.availability === 'available').length;
    const rented = products.filter(p => p.availability === 'rented').length;

    setText('#statTotal', products.length);
    setText('#statAvailable', available);
    setText('#statRented', rented);
    setText('#statBlog', blog.length);

    renderDashboardProducts();
    renderActivity();
  }

  function setText(sel, val) {
    const el = U.qs(sel);
    if (el) el.textContent = val;
  }

  function renderDashboardProducts() {
    const tbody = U.qs('#dashboardProductsTbody');
    if (!tbody) return;
    const list = S.getProducts().slice(0, 5);
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-row">Belum ada produk.</td></tr>';
      return;
    }
    tbody.innerHTML = list.map(p => {
      const avail = p.availability === 'available' ? 'available' : p.availability === 'limited' ? 'limited' : 'rented';
      return ''
        + '<tr>'
        + '  <td><div class="prod-cell"><div class="prod-thumb"><img src="' + U.escapeHtml(p.image) + '" alt=""></div><div class="prod-name">' + U.escapeHtml(p.name) + '</div></div></td>'
        + '  <td>' + U.escapeHtml(CAT_LABELS[p.category] || p.category) + '</td>'
        + '  <td>' + U.formatRupiah(p.pricePerDay) + '</td>'
        + '  <td>' + (p.stock || 0) + '</td>'
        + '  <td><span class="status-pill ' + avail + '">' + U.escapeHtml(AVAIL_LABELS[p.availability] || p.availability) + '</span></td>'
        + '</tr>';
    }).join('');
  }

  function renderActivity() {
    const list = U.qs('#activityList');
    if (!list) return;
    const activities = S.getActivity();
    if (!activities.length) {
      list.innerHTML = ''
        + '<div class="empty-state">'
        + '  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>'
        + '  <h4>Belum ada aktivitas</h4>'
        + '  <p>Aktivitas admin seperti menambah, mengedit, atau menghapus produk dan artikel akan muncul di sini.</p>'
        + '</div>';
      return;
    }
    const icons = {
      login: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>',
      logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
      'product-add': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
      'product-edit': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4z"/></svg>',
      'product-delete': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/></svg>',
      'blog-add': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/></svg>',
      'blog-edit': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4z"/></svg>',
      'blog-delete': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/></svg>',
      'blog-toggle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
      'settings-save': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>',
      'pricing-save': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/></svg>',
      reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 019-9 9.75 9.75 0 016.74 2.74L21 8M21 3v5h-5"/></svg>'
    };
    const dotClass = {
      'product-delete': 'red', 'blog-delete': 'red', reset: 'amber',
      'product-add': 'green', 'blog-add': 'green', 'settings-save': 'green', 'pricing-save': 'green'
    };
    list.innerHTML = activities.slice(0, 8).map(a => {
      const ic = icons[a.type] || icons['settings-save'];
      const dc = dotClass[a.type] || '';
      return ''
        + '<li class="activity-item">'
        + '  <div class="activity-dot ' + dc + '">' + ic + '</div>'
        + '  <div class="activity-body">'
        + '    <div class="activity-title">' + U.escapeHtml(a.title) + '</div>'
        + '    <div class="activity-time">' + U.escapeHtml(relativeTime(a.at)) + '</div>'
        + '  </div>'
        + '</li>';
    }).join('');
  }

  function relativeTime(iso) {
    const then = new Date(iso).getTime();
    if (isNaN(then)) return '';
    const diff = Date.now() - then;
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return 'Baru saja';
    const min = Math.floor(sec / 60);
    if (min < 60) return min + ' menit lalu';
    const hr = Math.floor(min / 60);
    if (hr < 24) return hr + ' jam lalu';
    const day = Math.floor(hr / 24);
    if (day < 7) return day + ' hari lalu';
    return U.formatDate(iso);
  }

  /* ===========================================================
     PRODUCT CRUD
     =========================================================== */
  let editingProductId = null;

  function getFilteredProducts() {
    let list = S.getProducts();
    const search = U.qs('#productSearchInput');
    const q = (search?.value || '').trim().toLowerCase();
    if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    if (ui.productCategoryFilter !== 'all') list = list.filter(p => p.category === ui.productCategoryFilter);
    if (ui.productStatusFilter !== 'all') list = list.filter(p => p.availability === ui.productStatusFilter);
    return list;
  }

  function renderProductsTable() {
    const tbody = U.qs('#productsTbody');
    if (!tbody) return;
    const list = getFilteredProducts();
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-row">Tidak ada produk yang cocok. Coba ubah filter atau tambahkan produk baru.</td></tr>';
      return;
    }
    tbody.innerHTML = list.map(p => {
      const avail = p.availability === 'available' ? 'available' : p.availability === 'limited' ? 'limited' : 'rented';
      return ''
        + '<tr>'
        + '  <td>'
        + '    <div class="prod-cell">'
        + '      <div class="prod-thumb"><img src="' + U.escapeHtml(p.image) + '" alt=""></div>'
        + '      <div><div class="prod-name">' + U.escapeHtml(p.name) + '</div><div class="prod-cat">' + U.escapeHtml(CAT_LABELS[p.category] || p.category) + '</div></div>'
        + '    </div>'
        + '  </td>'
        + '  <td class="hide-mobile">' + U.escapeHtml(CAT_LABELS[p.category] || p.category) + '</td>'
        + '  <td>' + U.formatRupiah(p.pricePerDay) + '</td>'
        + '  <td class="hide-mobile">' + (p.stock || 0) + '</td>'
        + '  <td><span class="status-pill ' + avail + '">' + U.escapeHtml(AVAIL_LABELS[p.availability] || p.availability) + '</span></td>'
        + '  <td>'
        + '    <div class="row-actions">'
        + '      <button class="icon-btn" data-view="' + U.escapeHtml(p.id) + '" aria-label="Lihat detail" title="Lihat detail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg></button>'
        + '      <button class="icon-btn" data-edit="' + U.escapeHtml(p.id) + '" aria-label="Edit" title="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4z"/></svg></button>'
        + '      <button class="icon-btn danger" data-delete="' + U.escapeHtml(p.id) + '" aria-label="Hapus" title="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/></svg></button>'
        + '    </div>'
        + '  </td>'
        + '</tr>';
    }).join('');

    U.qsa('[data-view]', tbody).forEach(b => b.addEventListener('click', () => viewProduct(b.getAttribute('data-view'))));
    U.qsa('[data-edit]', tbody).forEach(b => b.addEventListener('click', () => openProductForm(b.getAttribute('data-edit'))));
    U.qsa('[data-delete]', tbody).forEach(b => b.addEventListener('click', () => deleteProduct(b.getAttribute('data-delete'))));
  }

  function viewProduct(id) {
    const p = S.getProduct(id);
    if (!p) return;
    confirmDialog({
      title: p.name,
      message: 'Kategori: ' + (CAT_LABELS[p.category] || p.category) + '\nHarga/hari: ' + U.formatRupiah(p.pricePerDay) + '\nStok: ' + (p.stock || 0) + '\nStatus: ' + (AVAIL_LABELS[p.availability] || p.availability) + '\n\n' + (p.description || ''),
      confirmLabel: 'Edit Produk',
      onConfirm: () => openProductForm(id)
    });
  }

  function openProductForm(id) {
    editingProductId = id || null;
    const product = id ? S.getProduct(id) : null;
    const overlay = U.qs('#productFormModal');
    const body = U.qs('#productFormBody');
    if (!overlay || !body) return;

    const titleText = product ? 'Edit Produk' : 'Tambah Produk';
    const p = product || { name: '', category: 'ps5', description: '', pricePerDay: '', price3Days: '', price7Days: '', stock: 1, availability: 'available', image: '', accessories: '' };

    body.innerHTML = ''
      + '<div class="modal admin-modal"><div class="modal-body">'
      + '  <button class="modal-close" data-close-product-form aria-label="Tutup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M18 6L6 18M6 6l12 12"/></svg></button>'
      + '  <h2 style="margin-bottom: 6px;">' + titleText + '</h2>'
      + '  <p style="color: var(--text-muted); font-size: 0.88rem; margin: 0 0 20px;">Lengkapi informasi produk di bawah ini.</p>'
      + '  <form class="admin-form" id="productForm">'
      + '    <div class="form-row">'
      + '      <div class="admin-field"><label>Nama Produk <span class="req">*</span></label><input type="text" id="pfName" value="' + U.escapeHtml(p.name) + '" placeholder="Contoh: PlayStation 5 Slim" required></div>'
      + '      <div class="admin-field"><label>Kategori <span class="req">*</span></label>'
      + '        <select id="pfCategory">'
      + '          <option value="ps5"' + (p.category === 'ps5' ? ' selected' : '') + '>PS5</option>'
      + '          <option value="ps4"' + (p.category === 'ps4' ? ' selected' : '') + '>PS4</option>'
      + '          <option value="ps3"' + (p.category === 'ps3' ? ' selected' : '') + '>PS3</option>'
      + '          <option value="controller"' + (p.category === 'controller' ? ' selected' : '') + '>Controller</option>'
      + '          <option value="game"' + (p.category === 'game' ? ' selected' : '') + '>Game</option>'
      + '        </select>'
      + '      </div>'
      + '    </div>'
      + '    <div class="form-row full">'
      + '      <div class="admin-field"><label>Deskripsi Singkat <span class="req">*</span></label><textarea id="pfDesc" placeholder="Deskripsi produk..." required>' + U.escapeHtml(p.description) + '</textarea></div>'
      + '    </div>'
      + '    <div class="form-row">'
      + '      <div class="admin-field"><label>Harga / Hari (Rp) <span class="req">*</span></label><input type="number" id="pfPrice" value="' + (p.pricePerDay || '') + '" min="0" step="1000" required></div>'
      + '      <div class="admin-field"><label>Harga 3 Hari (Rp)</label><input type="number" id="pfPrice3" value="' + (p.price3Days || '') + '" min="0" step="1000"><div class="hint">Kosongkan = pakai diskon otomatis.</div></div>'
      + '    </div>'
      + '    <div class="form-row">'
      + '      <div class="admin-field"><label>Harga 7 Hari (Rp)</label><input type="number" id="pfPrice7" value="' + (p.price7Days || '') + '" min="0" step="1000"><div class="hint">Kosongkan = pakai diskon otomatis.</div></div>'
      + '      <div class="admin-field"><label>Stok / Jumlah Unit</label><input type="number" id="pfStock" value="' + (p.stock || 1) + '" min="0" required></div>'
      + '    </div>'
      + '    <div class="form-row">'
      + '      <div class="admin-field"><label>Status Ketersediaan</label>'
      + '        <select id="pfAvail">'
      + '          <option value="available"' + (p.availability === 'available' ? ' selected' : '') + '>Tersedia</option>'
      + '          <option value="limited"' + (p.availability === 'limited' ? ' selected' : '') + '>Stok Terbatas</option>'
      + '          <option value="rented"' + (p.availability === 'rented' ? ' selected' : '') + '>Sedang Disewa</option>'
      + '        </select>'
      + '      </div>'
      + '      <div class="admin-field"><label>Aksesori (pisahkan dengan koma)</label><input type="text" id="pfAccessories" value="' + U.escapeHtml((p.accessories || []).join(', ')) + '" placeholder="2 Controller, Kabel HDMI, 1 Game"></div>'
      + '    </div>'
      + '    <div class="form-row full">'
      + '      <div class="admin-field"><label>Gambar Produk</label>'
      + '        <label class="image-upload" for="pfImage">'
      + '          <div class="iu-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg></div>'
      + '          <div class="iu-text"><strong>Klik untuk unggah</strong> atau biarkan kosong</div>'
      + '          <div class="iu-hint">PNG/JPG/WebP/SVG, maks 2MB. Akan dioptimasi otomatis.</div>'
      + '        </label>'
      + '        <input type="file" id="pfImage" accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml">'
      + '        <div class="image-preview" id="pfPreview" style="' + (p.image ? '' : 'display:none;') + '"><img src="' + U.escapeHtml(p.image || '') + '" alt="Preview"></div>'
      + '      </div>'
      + '    </div>'
      + '    <div class="modal-actions">'
      + '      <button type="button" class="btn btn-outline" data-close-product-form>Batal</button>'
      + '      <button type="submit" class="btn btn-primary">' + (product ? 'Simpan Perubahan' : 'Tambah Produk') + '</button>'
      + '    </div>'
      + '  </form>'
      + '</div></div>';

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';

    U.qs('[data-close-product-form]', body)?.addEventListener('click', closeProductForm);
    overlay.addEventListener('click', function once(e) {
      if (e.target === overlay) { closeProductForm(); overlay.removeEventListener('click', once); }
    });

    const fileInput = U.qs('#pfImage', body);
    const preview = U.qs('#pfPreview', body);
    let currentImage = p.image || '';
    fileInput?.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (!U.isImageFile(file)) { U.toast('Tipe file tidak didukung.', 'error'); return; }
      if (file.size > 2 * 1024 * 1024) { U.toast('Ukuran file melebihi 2MB.', 'error'); return; }
      try {
        let dataUrl;
        if (file.type === 'image/svg+xml') {
          dataUrl = await U.readFileAsDataURL(file);
        } else {
          dataUrl = await U.compressImage(file, 640, 0.82);
        }
        currentImage = dataUrl;
        preview.innerHTML = '<img src="' + dataUrl + '" alt="Preview">';
        preview.style.display = '';
        U.toast('Gambar siap disimpan.', 'success');
      } catch (err) {
        U.toast('Gagal memproses gambar.', 'error');
      }
    });

    U.qs('#productForm', body).addEventListener('submit', (e) => {
      e.preventDefault();
      saveProduct({ existingImage: currentImage });
    });
  }

  function closeProductForm() {
    const overlay = U.qs('#productFormModal');
    if (!overlay) return;
    overlay.classList.remove('open');
    const body = U.qs('#productFormBody');
    if (body) body.innerHTML = '';
    document.body.style.overflow = '';
    editingProductId = null;
  }

  function saveProduct(opts) {
    opts = opts || {};
    const name = U.qs('#pfName').value.trim();
    const category = U.qs('#pfCategory').value;
    const description = U.qs('#pfDesc').value.trim();
    const pricePerDay = Number(U.qs('#pfPrice').value) || 0;
    const price3Days = Number(U.qs('#pfPrice3').value) || 0;
    const price7Days = Number(U.qs('#pfPrice7').value) || 0;
    const stock = Number(U.qs('#pfStock').value) || 0;
    const availability = U.qs('#pfAvail').value;
    const accessoriesRaw = U.qs('#pfAccessories').value.trim();
    const accessories = accessoriesRaw ? accessoriesRaw.split(',').map(s => s.trim()).filter(Boolean) : [];

    if (!name) { U.toast('Nama produk wajib diisi.', 'warning'); return; }
    if (!description) { U.toast('Deskripsi wajib diisi.', 'warning'); return; }
    if (pricePerDay <= 0) { U.toast('Harga per hari harus lebih dari 0.', 'warning'); return; }

    const existing = editingProductId ? S.getProduct(editingProductId) : null;
    const id = existing ? existing.id : U.uid('prod');
    const image = opts.existingImage || existing?.image || ('assets/images/products/' + (category === 'controller' ? 'dualsense' : category === 'game' ? 'game-family' : 'ps5-slim') + '.svg');

    const product = { id, name, category, description, pricePerDay, price3Days, price7Days, stock, availability, image, accessories };
    S.upsertProduct(product);
    logActivity(existing ? 'product-edit' : 'product-add', (existing ? 'Mengedit produk: ' : 'Menambahkan produk: ') + name);
    U.toast(existing ? 'Produk diperbarui.' : 'Produk ditambahkan.', 'success');
    closeProductForm();
    renderProductsTable();
    renderDashboard();
  }

  function deleteProduct(id) {
    const p = S.getProduct(id);
    if (!p) return;
    confirmDialog({
      title: 'Hapus Produk?',
      message: 'Produk "' + p.name + '" akan dihapus permanen.',
      confirmLabel: 'Hapus',
      danger: true,
      onConfirm: () => {
        S.deleteProduct(id);
        logActivity('product-delete', 'Menghapus produk: ' + p.name);
        U.toast('Produk dihapus.', 'success');
        renderProductsTable();
        renderDashboard();
      }
    });
  }

  /* ===========================================================
     BLOG CRUD
     =========================================================== */
  let editingPostId = null;

  function getFilteredBlog() {
    let list = S.getBlog();
    const search = U.qs('#blogSearchInput');
    const q = (search?.value || '').trim().toLowerCase();
    if (q) list = list.filter(p => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q));
    if (ui.blogStatusFilter !== 'all') list = list.filter(p => p.status === ui.blogStatusFilter);
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function renderBlogTable() {
    const tbody = U.qs('#blogTbody');
    if (!tbody) return;
    const list = getFilteredBlog();
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-row">Tidak ada artikel yang cocok. Coba ubah filter atau tulis artikel baru.</td></tr>';
      return;
    }
    tbody.innerHTML = list.map(p => ''
      + '<tr>'
      + '  <td>'
      + '    <div class="prod-cell">'
      + '      <div class="prod-thumb"><img src="' + U.escapeHtml(p.image) + '" alt=""></div>'
      + '      <div class="prod-name">' + U.escapeHtml(p.title) + '</div>'
      + '    </div>'
      + '  </td>'
      + '  <td class="hide-mobile">' + U.escapeHtml(U.formatDate(p.date)) + '</td>'
      + '  <td><span class="status-pill ' + (p.status === 'published' ? 'published' : 'draft') + '">' + (p.status === 'published' ? 'Published' : 'Draft') + '</span></td>'
      + '  <td class="hide-mobile">' + U.escapeHtml(p.excerpt.slice(0, 50)) + (p.excerpt.length > 50 ? '…' : '') + '</td>'
      + '  <td>'
      + '    <div class="row-actions">'
      + '      <button class="icon-btn" data-toggle-post="' + U.escapeHtml(p.id) + '" aria-label="Toggle status" title="Toggle Publish"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg></button>'
      + '      <button class="icon-btn" data-edit-post="' + U.escapeHtml(p.id) + '" aria-label="Edit" title="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4z"/></svg></button>'
      + '      <button class="icon-btn danger" data-delete-post="' + U.escapeHtml(p.id) + '" aria-label="Hapus" title="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/></svg></button>'
      + '    </div>'
      + '  </td>'
      + '</tr>'
    ).join('');

    U.qsa('[data-edit-post]', tbody).forEach(b => b.addEventListener('click', () => openBlogForm(b.getAttribute('data-edit-post'))));
    U.qsa('[data-delete-post]', tbody).forEach(b => b.addEventListener('click', () => deletePost(b.getAttribute('data-delete-post'))));
    U.qsa('[data-toggle-post]', tbody).forEach(b => b.addEventListener('click', () => togglePost(b.getAttribute('data-toggle-post'))));
  }

  function openBlogForm(id) {
    editingPostId = id || null;
    const post = id ? S.getBlog().find(p => p.id === id) : null;
    const overlay = U.qs('#blogFormModal');
    const body = U.qs('#blogFormBody');
    if (!overlay || !body) return;

    const p = post || { title: '', excerpt: '', content: '', date: new Date().toISOString().slice(0, 10), status: 'draft', image: 'assets/images/products/blog-promo.svg' };

    body.innerHTML = ''
      + '<div class="modal admin-modal"><div class="modal-body">'
      + '  <button class="modal-close" data-close-blog-form aria-label="Tutup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M18 6L6 18M6 6l12 12"/></svg></button>'
      + '  <h2 style="margin-bottom: 6px;">' + (post ? 'Edit Artikel' : 'Tulis Artikel') + '</h2>'
      + '  <p style="color: var(--text-muted); font-size: 0.88rem; margin: 0 0 20px;">Tulis berita atau promo untuk website publik.</p>'
      + '  <form class="admin-form" id="blogForm">'
      + '    <div class="form-row full"><div class="admin-field"><label>Judul <span class="req">*</span></label><input type="text" id="bfTitle" value="' + U.escapeHtml(p.title) + '" required></div></div>'
      + '    <div class="form-row">'
      + '      <div class="admin-field"><label>Tanggal</label><input type="date" id="bfDate" value="' + U.escapeHtml(p.date) + '"></div>'
      + '      <div class="admin-field"><label>Status</label><select id="bfStatus"><option value="draft"' + (p.status === 'draft' ? ' selected' : '') + '>Draft</option><option value="published"' + (p.status === 'published' ? ' selected' : '') + '>Published</option></select></div>'
      + '    </div>'
      + '    <div class="form-row full"><div class="admin-field"><label>Ringkasan <span class="req">*</span></label><textarea id="bfExcerpt" rows="2" required>' + U.escapeHtml(p.excerpt) + '</textarea></div></div>'
      + '    <div class="form-row full"><div class="admin-field"><label>Konten Lengkap <span class="req">*</span></label><textarea id="bfContent" rows="6" required>' + U.escapeHtml(p.content) + '</textarea></div></div>'
      + '    <div class="form-row full">'
      + '      <div class="admin-field"><label>Thumbnail</label>'
      + '        <label class="image-upload" for="bfImage"><div class="iu-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg></div><div class="iu-text"><strong>Klik untuk unggah</strong></div><div class="iu-hint">Maks 2MB.</div></label>'
      + '        <input type="file" id="bfImage" accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml">'
      + '        <div class="image-preview" id="bfPreview" style="' + (p.image ? '' : 'display:none;') + '"><img src="' + U.escapeHtml(p.image || '') + '" alt="Preview"></div>'
      + '      </div>'
      + '    </div>'
      + '    <div class="modal-actions">'
      + '      <button type="button" class="btn btn-outline" data-close-blog-form>Batal</button>'
      + '      <button type="submit" class="btn btn-primary">' + (post ? 'Simpan' : 'Tambah Artikel') + '</button>'
      + '    </div>'
      + '  </form>'
      + '</div></div>';

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';

    U.qs('[data-close-blog-form]', body)?.addEventListener('click', closeBlogForm);
    overlay.addEventListener('click', function once(e) {
      if (e.target === overlay) { closeBlogForm(); overlay.removeEventListener('click', once); }
    });

    const fileInput = U.qs('#bfImage', body);
    const preview = U.qs('#bfPreview', body);
    let currentImage = p.image || '';
    fileInput?.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (!U.isImageFile(file)) { U.toast('Tipe file tidak didukung.', 'error'); return; }
      if (file.size > 2 * 1024 * 1024) { U.toast('Ukuran file melebihi 2MB.', 'error'); return; }
      try {
        const dataUrl = file.type === 'image/svg+xml' ? await U.readFileAsDataURL(file) : await U.compressImage(file, 800, 0.82);
        currentImage = dataUrl;
        preview.innerHTML = '<img src="' + dataUrl + '" alt="Preview">';
        preview.style.display = '';
      } catch (err) { U.toast('Gagal memproses gambar.', 'error'); }
    });

    U.qs('#blogForm', body).addEventListener('submit', (e) => {
      e.preventDefault();
      savePost({ existingImage: currentImage });
    });
  }

  function closeBlogForm() {
    const overlay = U.qs('#blogFormModal');
    if (!overlay) return;
    overlay.classList.remove('open');
    U.qs('#blogFormBody').innerHTML = '';
    document.body.style.overflow = '';
    editingPostId = null;
  }

  function savePost(opts) {
    const title = U.qs('#bfTitle').value.trim();
    const excerpt = U.qs('#bfExcerpt').value.trim();
    const content = U.qs('#bfContent').value.trim();
    const date = U.qs('#bfDate').value || new Date().toISOString().slice(0, 10);
    const status = U.qs('#bfStatus').value;
    if (!title || !excerpt || !content) { U.toast('Lengkapi semua field wajib.', 'warning'); return; }
    const existing = editingPostId ? S.getBlog().find(p => p.id === editingPostId) : null;
    const id = existing ? existing.id : U.uid('post');
    const image = opts.existingImage || existing?.image || 'assets/images/products/blog-promo.svg';
    S.upsertPost({ id, title, excerpt, content, date, status, image });
    logActivity(existing ? 'blog-edit' : 'blog-add', (existing ? 'Mengedit artikel: ' : 'Menambahkan artikel: ') + title);
    U.toast(existing ? 'Artikel diperbarui.' : 'Artikel ditambahkan.', 'success');
    closeBlogForm();
    renderBlogTable();
    renderDashboard();
  }

  function deletePost(id) {
    const p = S.getBlog().find(b => b.id === id);
    if (!p) return;
    confirmDialog({
      title: 'Hapus Artikel?',
      message: 'Artikel "' + p.title + '" akan dihapus permanen.',
      confirmLabel: 'Hapus',
      danger: true,
      onConfirm: () => {
        S.deletePost(id);
        logActivity('blog-delete', 'Menghapus artikel: ' + p.title);
        U.toast('Artikel dihapus.', 'success');
        renderBlogTable();
        renderDashboard();
      }
    });
  }

  function togglePost(id) {
    const p = S.getBlog().find(b => b.id === id);
    if (!p) return;
    p.status = p.status === 'published' ? 'draft' : 'published';
    S.upsertPost(p);
    logActivity('blog-toggle', (p.status === 'published' ? 'Mempublikasikan' : 'Menjadikan draft') + ' artikel: ' + p.title);
    U.toast(p.status === 'published' ? 'Artikel dipublikasikan.' : 'Artikel menjadi draft.', 'success');
    renderBlogTable();
    renderDashboard();
  }

  /* ===========================================================
     BUSINESS SETTINGS (organized sections)
     =========================================================== */
  function renderBusinessForm() {
    const wrap = U.qs('#businessForm');
    if (!wrap) return;
    const s = Settings.get();
    wrap.innerHTML = ''
      + '<div class="settings-stack">'
      + '  <div class="settings-card">'
      + '    <div class="admin-card-head"><div><h3>Informasi Bisnis</h3><div class="section-desc">Identitas utama usaha rental.</div></div></div>'
      + '    <div class="admin-card-body">'
      + '      <div class="admin-form">'
      + '        <div class="form-row">'
      + '          <div class="admin-field"><label>Nama Bisnis</label><input type="text" id="setBusinessName" value="' + U.escapeHtml(s.businessName) + '"></div>'
      + '          <div class="admin-field"><label>Tagline</label><input type="text" id="setTagline" value="' + U.escapeHtml(s.tagline) + '"></div>'
      + '        </div>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="settings-card">'
      + '    <div class="admin-card-head"><div><h3>Kontak &amp; Sosial Media</h3><div class="section-desc">Bagaimana pelanggan menghubungi kamu.</div></div></div>'
      + '    <div class="admin-card-body">'
      + '      <div class="admin-form">'
      + '        <div class="form-row">'
      + '          <div class="admin-field"><label>Nomor WhatsApp</label><input type="text" id="setWhatsapp" value="' + U.escapeHtml(s.whatsapp) + '"><div class="hint">Format: 628xxxxxxxxxx</div></div>'
      + '          <div class="admin-field"><label>Username Instagram</label><input type="text" id="setInstagram" value="' + U.escapeHtml(s.instagram) + '"></div>'
      + '        </div>'
      + '        <div class="form-row">'
      + '          <div class="admin-field"><label>Email</label><input type="email" id="setEmail" value="' + U.escapeHtml(s.email) + '"></div>'
      + '          <div class="admin-field"><label>Jam Operasional</label><input type="text" id="setHours" value="' + U.escapeHtml(s.operatingHours) + '"></div>'
      + '        </div>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="settings-card">'
      + '    <div class="admin-card-head"><div><h3>Alamat &amp; Area Layanan</h3><div class="section-desc">Lokasi usaha dan cakupan antar-jemput.</div></div></div>'
      + '    <div class="admin-card-body">'
      + '      <div class="admin-form">'
      + '        <div class="form-row full"><div class="admin-field"><label>Alamat</label><textarea id="setAddress" rows="2">' + U.escapeHtml(s.address) + '</textarea></div></div>'
      + '        <div class="form-row">'
      + '          <div class="admin-field"><label>Cakupan Antar-Jemput</label><textarea id="setCoverage" rows="2">' + U.escapeHtml(s.deliveryCoverage) + '</textarea></div>'
      + '          <div class="admin-field"><label>Catatan Biaya Antar-Jemput</label><textarea id="setDeliveryNote" rows="2">' + U.escapeHtml(s.deliveryFeeNote) + '</textarea></div>'
      + '        </div>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="settings-card">'
      + '    <div class="admin-card-head"><div><h3>Kebijakan Penyewaan</h3><div class="section-desc">Aturan sewa, pembayaran, dan denda.</div></div></div>'
      + '    <div class="admin-card-body">'
      + '      <div class="admin-form">'
      + '        <div class="form-row">'
      + '          <div class="admin-field"><label>Biaya Keterlambatan (/hari, Rp)</label><input type="number" id="setLateFee" value="' + (s.lateReturnFee || 0) + '" min="0" step="1000"></div>'
      + '          <div class="admin-field"><label>Metode Pembayaran (pisahkan koma)</label><input type="text" id="setPayments" value="' + U.escapeHtml((s.paymentMethods || []).join(', ')) + '"></div>'
      + '        </div>'
      + '        <div class="form-row full"><div class="admin-field"><label>Kebijakan Sewa (satu per baris)</label><textarea id="setPolicies" rows="6">' + U.escapeHtml((s.rentalPolicies || []).join('\n')) + '</textarea></div></div>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="settings-save-bar">'
      + '    <span class="save-note">Perubahan langsung tampil di website publik setelah disimpan.</span>'
      + '    <button type="button" class="btn btn-primary" id="saveBusinessBtn">Simpan Pengaturan Bisnis</button>'
      + '  </div>'
      + '</div>';
    U.qs('#saveBusinessBtn').addEventListener('click', saveBusiness);
  }

  function saveBusiness() {
    const s = Settings.get();
    const updated = {
      ...s,
      businessName: U.qs('#setBusinessName').value.trim() || s.businessName,
      tagline: U.qs('#setTagline').value.trim(),
      whatsapp: U.qs('#setWhatsapp').value.trim(),
      instagram: U.qs('#setInstagram').value.trim().replace(/^@/, ''),
      email: U.qs('#setEmail').value.trim(),
      operatingHours: U.qs('#setHours').value.trim(),
      address: U.qs('#setAddress').value.trim(),
      deliveryCoverage: U.qs('#setCoverage').value.trim(),
      deliveryFeeNote: U.qs('#setDeliveryNote').value.trim(),
      lateReturnFee: Number(U.qs('#setLateFee').value) || 0,
      paymentMethods: U.qs('#setPayments').value.split(',').map(x => x.trim()).filter(Boolean),
      rentalPolicies: U.qs('#setPolicies').value.split('\n').map(x => x.trim()).filter(Boolean)
    };
    if (!U.isValidWhatsapp(updated.whatsapp)) {
      U.toast('Nomor WhatsApp tidak valid.', 'error');
      return;
    }
    Settings.save(updated);
    logActivity('settings-save', 'Menyimpan pengaturan bisnis');
  }

  /* ===========================================================
     PRICING SETTINGS (organized)
     =========================================================== */
  function renderPricingForm() {
    const wrap = U.qs('#pricingForm');
    if (!wrap) return;
    const p = Settings.getPricing();
    wrap.innerHTML = ''
      + '<div class="settings-stack">'
      + '  <div class="settings-card">'
      + '    <div class="admin-card-head"><div><h3>Diskon Durasi Sewa</h3><div class="section-desc">Diskon otomatis untuk sewa 3 hari dan 7 hari.</div></div></div>'
      + '    <div class="admin-card-body">'
      + '      <div class="admin-form">'
      + '        <div class="form-row">'
      + '          <div class="admin-field"><label>Diskon Sewa 3 Hari (%)</label><input type="number" id="prDisc3" value="' + Math.round((p.threeDayDiscount || 0) * 100) + '" min="0" max="100"><div class="hint">Diskon otomatis untuk sewa 3 hari.</div></div>'
      + '          <div class="admin-field"><label>Diskon Sewa 7 Hari (%)</label><input type="number" id="prDisc7" value="' + Math.round((p.sevenDayDiscount || 0) * 100) + '" min="0" max="100"><div class="hint">Diskon otomatis untuk sewa 7 hari.</div></div>'
      + '        </div>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="settings-card">'
      + '    <div class="admin-card-head"><div><h3>Biaya Tambahan</h3><div class="section-desc">Biaya untuk aksesori dan paket game tambahan.</div></div></div>'
      + '    <div class="admin-card-body">'
      + '      <div class="admin-form">'
      + '        <div class="form-row">'
      + '          <div class="admin-field"><label>Biaya Controller Tambahan (/hari, Rp)</label><input type="number" id="prController" value="' + (p.extraControllerFee || 0) + '" min="0" step="1000"></div>'
      + '          <div class="admin-field"><label>Biaya Paket Game (/hari, Rp)</label><input type="number" id="prGame" value="' + (p.gamePackageFee || 0) + '" min="0" step="1000"></div>'
      + '        </div>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="settings-card">'
      + '    <div class="admin-card-body">'
      + '      <p style="font-size: 0.86rem; color: var(--text-muted); margin: 0; line-height: 1.6;">Diskon diterapkan otomatis jika harga 3 hari / 7 hari pada produk tidak diisi manual. Harga per produk diatur pada menu <strong>Kelola Produk</strong>. Semua perhitungan di website publik memakai pengaturan harga ini.</p>'
      + '    </div>'
      + '  </div>'
      + '  <div class="settings-save-bar">'
      + '    <span class="save-note">Perubahan langsung mempengaruhi kalkulator sewa di website publik.</span>'
      + '    <button type="button" class="btn btn-primary" id="savePricingBtn">Simpan Pengaturan Harga</button>'
      + '  </div>'
      + '</div>';
    U.qs('#savePricingBtn').addEventListener('click', savePricing);
  }

  function savePricing() {
    const p = Settings.getPricing();
    const updated = {
      ...p,
      threeDayDiscount: (Number(U.qs('#prDisc3').value) || 0) / 100,
      sevenDayDiscount: (Number(U.qs('#prDisc7').value) || 0) / 100,
      extraControllerFee: Number(U.qs('#prController').value) || 0,
      gamePackageFee: Number(U.qs('#prGame').value) || 0
    };
    Settings.savePricing(updated);
    logActivity('pricing-save', 'Menyimpan pengaturan harga');
  }

  /* ===========================================================
     CONFIRM DIALOG
     =========================================================== */
  function confirmDialog(opts) {
    const overlay = U.qs('#confirmModal');
    const body = U.qs('#confirmModalBody');
    if (!overlay || !body) return;
    const isInfoOnly = !opts.danger && opts.confirmLabel && opts.confirmLabel !== 'Hapus' && !opts.onConfirm;
    body.innerHTML = ''
      + '<div class="modal" style="max-width: 440px;">'
      + '  <div class="confirm-body">'
      + '    <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg></div>'
      + '    <h3>' + U.escapeHtml(opts.title || 'Konfirmasi') + '</h3>'
      + '    <p style="white-space: pre-line;">' + U.escapeHtml(opts.message || '') + '</p>'
      + '    <div class="confirm-actions">'
      + '      <button class="btn btn-outline" data-cancel>' + (opts.danger ? 'Batal' : 'Tutup') + '</button>'
      + '      <button class="btn ' + (opts.danger ? '' : 'btn-primary') + '" data-confirm style="' + (opts.danger ? 'background: var(--rented); color:#fff;' : '') + '">' + U.escapeHtml(opts.confirmLabel || 'Konfirmasi') + '</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    U.qs('[data-cancel]', body).addEventListener('click', closeConfirm);
    U.qs('[data-confirm]', body).addEventListener('click', () => {
      closeConfirm();
      opts.onConfirm && opts.onConfirm();
    });
    overlay.addEventListener('click', function once(e) {
      if (e.target === overlay) { closeConfirm(); overlay.removeEventListener('click', once); }
    });
  }

  function closeConfirm() {
    const overlay = U.qs('#confirmModal');
    if (!overlay) return;
    overlay.classList.remove('open');
    U.qs('#confirmModalBody').innerHTML = '';
    document.body.style.overflow = '';
  }

  /* ===========================================================
     INIT
     =========================================================== */
  function init() {
    S.seedIfNeeded();
    initLogin();
    initSidebar();
    renderCurrentDate();

    // Add product / blog buttons
    U.qs('#addProductBtn')?.addEventListener('click', () => openProductForm(null));
    U.qs('#addBlogBtn')?.addEventListener('click', () => openBlogForm(null));

    // Product filters
    U.qs('#productSearchInput')?.addEventListener('input', U.debounce(renderProductsTable, 200));
    U.qs('#productCategoryFilter')?.addEventListener('change', e => {
      ui.productCategoryFilter = e.target.value;
      renderProductsTable();
    });
    U.qs('#productStatusFilter')?.addEventListener('change', e => {
      ui.productStatusFilter = e.target.value;
      renderProductsTable();
    });

    // Blog filters
    U.qs('#blogSearchInput')?.addEventListener('input', U.debounce(renderBlogTable, 200));
    U.qs('#blogStatusFilter')?.addEventListener('change', e => {
      ui.blogStatusFilter = e.target.value;
      renderBlogTable();
    });

    // Restore session
    if (S.getAuth()) {
      showApp();
    } else {
      showLogin();
    }
  }

  // Auto-init on DOMContentLoaded (defer ensures order)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TrentAdmin = { init };
})(window);
