/* =========================================================
   T-RENT — products.js
   Product catalog rendering, filtering, search, sorting,
   detail modal. Reads data from TrentStorage.
   ========================================================= */

(function (global) {
  'use strict';

  const S = global.TrentStorage;
  const U = global.TrentUtils;
  const Settings = global.TrentSettings;

  const CAT_LABELS = {
    ps5: 'PS5',
    ps4: 'PS4',
    ps3: 'PS3',
    controller: 'Controller',
    game: 'Game'
  };

  const AVAIL_LABELS = {
    available: 'Tersedia',
    limited: 'Stok Terbatas',
    rented: 'Sedang Disewa'
  };

  const state = {
    category: 'all',
    query: '',
    sort: 'default',
    loading: false
  };

  /* ---------- Helpers ---------- */
  function productImageUrl(p) {
    if (!p || !p.image) return 'assets/images/products/ps5-slim.svg';
    return p.image;
  }

  function availabilityBadge(avail) {
    const cls = avail === 'available' ? 'badge-available'
              : avail === 'limited'   ? 'badge-limited'
              : 'badge-rented';
    return '<span class="badge ' + cls + '"><span class="badge-dot"></span>' + U.escapeHtml(AVAIL_LABELS[avail] || avail) + '</span>';
  }

  function categoryBadge(cat) {
    return '<span class="badge badge-category">' + U.escapeHtml(CAT_LABELS[cat] || cat) + '</span>';
  }

  /* ---------- Filter / sort ---------- */
  function getFilteredProducts() {
    let list = S.getProducts();
    if (state.category !== 'all') {
      list = list.filter(p => p.category === state.category);
    }
    if (state.query.trim()) {
      const q = state.query.trim().toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    }
    switch (state.sort) {
      case 'price-asc':  list = list.slice().sort((a, b) => a.pricePerDay - b.pricePerDay); break;
      case 'price-desc': list = list.slice().sort((a, b) => b.pricePerDay - a.pricePerDay); break;
      case 'name':       list = list.slice().sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return list;
  }

  /* ---------- Render ---------- */
  function renderSkeletons(n) {
    const grid = U.qs('#productGrid');
    if (!grid) return;
    let html = '';
    for (let i = 0; i < n; i++) {
      html += ''
        + '<div class="skeleton-card" aria-hidden="true">'
        + '  <div class="sk-media skeleton-line"></div>'
        + '  <div class="sk-body">'
        + '    <div class="skeleton-line"></div>'
        + '    <div class="skeleton-line short"></div>'
        + '  </div>'
        + '</div>';
    }
    grid.innerHTML = html;
  }

  function renderEmpty(message) {
    const grid = U.qs('#productGrid');
    if (!grid) return;
    grid.innerHTML = ''
      + '<div class="state-block" style="grid-column: 1 / -1;">'
      + '  <div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg></div>'
      + '  <h3>Produk tidak ditemukan</h3>'
      + '  <p>' + U.escapeHtml(message || 'Coba kata kunci lain atau ubah filter kategori.') + '</p>'
      + '</div>';
  }

  function renderError(message) {
    const grid = U.qs('#productGrid');
    if (!grid) return;
    grid.innerHTML = ''
      + '<div class="state-block" style="grid-column: 1 / -1;">'
      + '  <div class="icon" style="color: var(--rented);"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg></div>'
      + '  <h3>Gagal memuat produk</h3>'
      + '  <p>' + U.escapeHtml(message || 'Terjadi kesalahan. Silakan muat ulang halaman.') + '</p>'
      + '</div>';
  }

  function renderProducts() {
    const grid = U.qs('#productGrid');
    if (!grid) return;
    try {
      const list = getFilteredProducts();
      if (!list.length) {
        renderEmpty();
        return;
      }
      grid.innerHTML = list.map(p => productCardHtml(p)).join('');
      if (global.TrentAnimations && typeof global.TrentAnimations.observeReveal === 'function') {
        global.TrentAnimations.observeReveal(grid);
      } else {
        U.qsa('.reveal', grid).forEach(el => el.classList.add('in'));
      }
      // Wire up buttons
      U.qsa('[data-detail-id]', grid).forEach(btn => {
        btn.addEventListener('click', () => openProductModal(btn.getAttribute('data-detail-id')));
      });
      U.qsa('[data-book-id]', grid).forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-book-id');
          const product = S.getProduct(id);
          if (!product) return;
          if (product.availability === 'rented') {
            U.toast('Produk sedang disewa dan tidak bisa dipesan.', 'warning');
            return;
          }
          // Pre-select in booking form and scroll
          const sel = U.qs('#bookingProduct');
          if (sel) {
            sel.value = id;
            sel.dispatchEvent(new Event('change'));
          }
          document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    } catch (e) {
      console.error(e);
      renderError();
    }
  }

  function productCardHtml(p) {
    const disabled = p.availability === 'rented';
    const bookBtn = disabled
      ? '<button class="btn btn-primary btn-sm" disabled>Sedang Disewa</button>'
      : '<button class="btn btn-primary btn-sm" data-book-id="' + U.escapeHtml(p.id) + '">Sewa Sekarang</button>';
    return ''
      + '<article class="product-card reveal" data-product-id="' + U.escapeHtml(p.id) + '">'
      + '  <div class="product-media">'
      + '    <img src="' + U.escapeHtml(productImageUrl(p)) + '" alt="' + U.escapeHtml(p.name) + '" loading="lazy">'
      + '    <div class="product-availability">' + availabilityBadge(p.availability) + '</div>'
      + '  </div>'
      + '  <div class="product-body">'
      + '    <div class="product-cat">' + categoryBadge(p.category) + '</div>'
      + '    <h3 class="product-name">' + U.escapeHtml(p.name) + '</h3>'
      + '    <p class="product-desc">' + U.escapeHtml(p.description) + '</p>'
      + '    <div class="product-price">'
      + '      <span class="amount">' + U.formatRupiah(p.pricePerDay) + '</span>'
      + '      <span class="per">/ hari</span>'
      + '    </div>'
      + '    <div class="product-actions">'
      + '      <button class="btn btn-outline btn-sm" data-detail-id="' + U.escapeHtml(p.id) + '">Detail Produk</button>'
      + '      ' + bookBtn
      + '    </div>'
      + '  </div>'
      + '</article>';
  }

  /* ---------- Product detail modal ---------- */
  function openProductModal(id) {
    const p = S.getProduct(id);
    if (!p) { U.toast('Produk tidak ditemukan.', 'error'); return; }
    const overlay = U.qs('#productModal');
    if (!overlay) return;
    const body = U.qs('#productModalBody');
    if (!body) return;

    const durations = [
      { days: 1, label: '1 Hari' },
      { days: 3, label: '3 Hari' },
      { days: 7, label: '7 Hari (1 Minggu)' }
    ];
    const priceRows = durations.map(d => {
      const r = Settings.computePrice(p, d.days, 1);
      return '<div class="modal-meta-row"><span class="label">' + d.label + '</span><span class="value">' + U.formatRupiah(r.breakdown.subtotal) + '</span></div>';
    }).join('');

    const accessories = (p.accessories || []).map(a => '<li>' + U.escapeHtml(a) + '</li>').join('') || '<li>Paket standar</li>';
    const settings = Settings.get();
    const disabled = p.availability === 'rented';
    const orderBtn = disabled
      ? '<button class="btn btn-primary" disabled>Sedang Disewa</button>'
      : '<button class="btn btn-primary" id="modalBookBtn">Sewa Sekarang</button>';

    body.innerHTML = ''
      + '<div class="modal-grid">'
      + '  <div class="modal-media">'
      + '    <img src="' + U.escapeHtml(productImageUrl(p)) + '" alt="' + U.escapeHtml(p.name) + '">'
      + '  </div>'
      + '  <div class="modal-body">'
      + '    <div class="modal-cat">' + categoryBadge(p.category) + ' ' + availabilityBadge(p.availability) + '</div>'
      + '    <h2>' + U.escapeHtml(p.name) + '</h2>'
      + '    <p style="color: var(--text-muted); margin: 0 0 16px;">' + U.escapeHtml(p.description) + '</p>'
      + '    <h4 style="font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); margin-bottom: 8px;">Harga Sewa</h4>'
      + '    <div class="modal-meta">' + priceRows + '</div>'
      + '    <div class="modal-includes">'
      + '      <h4>Termasuk dalam Paket</h4>'
      + '      <ul>' + accessories + '</ul>'
      + '    </div>'
      + '    <div class="modal-terms">Stok tersedia: <strong>' + (p.stock || 0) + ' unit</strong>. Pembayaran via '
      +        U.escapeHtml((settings.paymentMethods || []).join(', ')) + '. Keterlambatan dikenakan biaya Rp ' + (settings.lateReturnFee || 0).toLocaleString('id-ID') + '/hari.</div>'
      + '    <div class="modal-actions">'
      + '      <button class="btn btn-outline" data-close-modal>Tutup</button>'
      + '      ' + orderBtn
      + '    </div>'
      + '  </div>'
      + '</div>';

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';

    U.qs('[data-close-modal]', body)?.addEventListener('click', closeModal);
    const bookBtn = U.qs('#modalBookBtn', body);
    if (bookBtn) {
      bookBtn.addEventListener('click', () => {
        closeModal();
        const sel = U.qs('#bookingProduct');
        if (sel) {
          sel.value = p.id;
          sel.dispatchEvent(new Event('change'));
        }
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function closeModal() {
    const overlay = U.qs('#productModal');
    if (overlay) {
      overlay.classList.remove('open');
      const body = U.qs('#productModalBody');
      if (body) body.innerHTML = '';
    }
    document.body.style.overflow = '';
  }

  /* ---------- Wiring ---------- */
  function init() {
    // Filter chips
    U.qsa('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        U.qsa('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        state.category = chip.getAttribute('data-filter') || 'all';
        renderProducts();
      });
    });

    // Search
    const search = U.qs('#productSearch');
    if (search) {
      search.addEventListener('input', U.debounce(e => {
        state.query = e.target.value;
        renderProducts();
      }, 200));
    }

    // Sort
    const sort = U.qs('#productSort');
    if (sort) {
      sort.addEventListener('change', e => {
        state.sort = e.target.value;
        renderProducts();
      });
    }

    // Modal close on overlay click & escape
    const overlay = U.qs('#productModal');
    if (overlay) {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeModal();
      });
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });

    // Initial load with skeleton
    state.loading = true;
    renderSkeletons(6);
    setTimeout(() => {
      state.loading = false;
      renderProducts();
    }, 350);
  }

  global.TrentProducts = {
    init,
    renderProducts,
    openProductModal,
    closeModal,
    CAT_LABELS,
    AVAIL_LABELS
  };
})(window);
