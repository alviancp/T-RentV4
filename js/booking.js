/* =========================================================
   T-RENT — booking.js
   Rental calculator + booking form with validation and
   structured WhatsApp order message.
   ========================================================= */

(function (global) {
  'use strict';

  const S = global.TrentStorage;
  const U = global.TrentUtils;
  const Settings = global.TrentSettings;

  const state = {
    productId: '',
    days: 1,
    qty: 1,
    pickup: 'pickup',   // pickup | delivery
    address: '',
    name: '',
    whatsapp: '',
    notes: ''
  };

  const DURATIONS = [
    { days: 1, label: '1 Hari (24 Jam)' },
    { days: 3, label: '3 Hari' },
    { days: 7, label: '7 Hari (1 Minggu)' }
  ];

  /* ---------- Populate product select ---------- */
  function populateProducts() {
    const sel = U.qs('#bookingProduct');
    if (!sel) return;
    const products = S.getProducts().filter(p => p.availability !== 'rented');
    sel.innerHTML = '<option value="">— Pilih PlayStation —</option>'
      + products.map(p => '<option value="' + U.escapeHtml(p.id) + '">' + U.escapeHtml(p.name) + ' — ' + U.formatRupiah(p.pricePerDay) + '/hari</option>').join('');
  }

  /* ---------- Compute and render summary ---------- */
  function getSelectedProduct() {
    return state.productId ? S.getProduct(state.productId) : null;
  }

  function updateSummary() {
    const product = getSelectedProduct();
    const summaryEl = U.qs('#bookingSummary');
    if (!summaryEl) return;
    if (!product) {
      summaryEl.innerHTML = ''
        + '<h3>Ringkasan Pesanan</h3>'
        + '<p style="color: rgba(255,255,255,0.7); font-size: 0.9rem; margin: 0;">Pilih produk terlebih dahulu untuk melihat ringkasan sewa.</p>';
      return;
    }
    const r = Settings.computePrice(product, state.days, state.qty);
    const b = r.breakdown;
    const durationLabel = DURATIONS.find(d => d.days === state.days)?.label || (state.days + ' Hari');

    const rows = []
      .concat([['Produk', product.name]])
      .concat([['Durasi', durationLabel]])
      .concat([['Harga/hari', U.formatRupiah(b.daily)]])
      .concat(b.discount > 0 ? [['Diskon (' + Math.round(b.discountRate * 100) + '%)', '- ' + U.formatRupiah(b.discount)]] : [])
      .concat([['Subtotal/unit', U.formatRupiah(b.subtotal)]])
      .concat([['Jumlah unit', String(b.qty)]]);

    const deliveryRow = state.pickup === 'delivery'
      ? '<div class="summary-row"><span>Antar-Jemput</span><span class="v">' + U.escapeHtml(state.address ? state.address.slice(0, 28) + (state.address.length > 28 ? '…' : '') : 'Lengkapi alamat') + '</span></div>'
      : '<div class="summary-row"><span>Pengambilan</span><span class="v">Ambil sendiri</span></div>';

    summaryEl.innerHTML = ''
      + '<h3>Ringkasan Pesanan</h3>'
      + rows.map(([k, v]) => '<div class="summary-row"><span>' + U.escapeHtml(k) + '</span><span class="v">' + U.escapeHtml(v) + '</span></div>').join('')
      + deliveryRow
      + '<div class="summary-total"><span class="label">Estimasi Total</span><span class="amount">' + U.formatRupiah(r.total) + '</span></div>'
      + '<p class="summary-note">Estimasi harga belum termasuk biaya antar-jemput. Pesanan akan dikonfirmasi oleh pemilik usaha setelah WhatsApp diterima.</p>';
  }

  /* ---------- Validation ---------- */
  function validate() {
    const errors = [];
    if (!state.productId) errors.push({ field: 'bookingProduct', msg: 'Pilih produk PlayStation.' });
    if (!state.name || state.name.trim().length < 3) errors.push({ field: 'bookingName', msg: 'Masukkan nama lengkap (min. 3 karakter).' });
    if (!U.isValidWhatsapp(state.whatsapp)) errors.push({ field: 'bookingWhatsapp', msg: 'Nomor WhatsApp tidak valid (contoh: 0812xxxxxxx).' });
    if (state.pickup === 'delivery' && (!state.address || state.address.trim().length < 8)) {
      errors.push({ field: 'bookingAddress', msg: 'Lengkapi alamat pengantaran.' });
    }
    if (state.qty < 1) errors.push({ field: 'bookingQty', msg: 'Jumlah unit minimal 1.' });
    return errors;
  }

  function showErrors(errors) {
    // Clear previous
    U.qsa('.field.invalid').forEach(f => f.classList.remove('invalid'));
    U.qsa('.error-text').forEach(e => e.textContent = '');
    errors.forEach(e => {
      const field = U.qs('#' + e.field)?.closest('.field');
      if (field) {
        field.classList.add('invalid');
        const err = U.qs('.error-text', field);
        if (err) err.textContent = e.msg;
      }
    });
    if (errors.length) U.toast(errors[0].msg, 'warning');
  }

  /* ---------- WhatsApp message ---------- */
  function buildWhatsappMessage() {
    const product = getSelectedProduct();
    if (!product) return '';
    const r = Settings.computePrice(product, state.days, state.qty);
    const settings = Settings.get();
    const durationLabel = DURATIONS.find(d => d.days === state.days)?.label || (state.days + ' Hari');

    const lines = [];
    lines.push('Halo ' + settings.businessName + ', saya ingin menyewa PlayStation.');
    lines.push('');
    lines.push('Detail Pesanan:');
    lines.push('- Nama: ' + state.name.trim());
    lines.push('- Produk: ' + product.name);
    lines.push('- Durasi: ' + durationLabel);
    lines.push('- Jumlah unit: ' + state.qty);
    lines.push('- Estimasi total: ' + U.formatRupiah(r.total));
    lines.push('- Pengambilan: ' + (state.pickup === 'delivery' ? 'Antar-Jemput' : 'Ambil Sendiri'));
    if (state.pickup === 'delivery') lines.push('- Alamat: ' + state.address.trim());
    if (state.notes.trim()) lines.push('- Catatan: ' + state.notes.trim());
    lines.push('');
    lines.push('Mohon konfirmasi ketersediaan dan total akhir. Terima kasih.');
    return lines.join('\n');
  }

  function submitOrder() {
    const errors = validate();
    if (errors.length) { showErrors(errors); return; }
    showErrors([]);
    const product = getSelectedProduct();
    if (product.availability === 'rented') {
      U.toast('Produk sedang disewa dan tidak bisa dipesan.', 'warning');
      return;
    }
    const message = buildWhatsappMessage();
    const settings = Settings.get();
    const link = Settings.whatsappLink(settings.whatsapp, message);
    U.toast('Membuka WhatsApp... Mohon tunggu konfirmasi pemilik.', 'success');
    setTimeout(() => { window.open(link, '_blank', 'noopener'); }, 400);
  }

  /* ---------- Wiring ---------- */
  function init() {
    populateProducts();

    const productSel = U.qs('#bookingProduct');
    const daysSel = U.qs('#bookingDuration');
    const qtyInput = U.qs('#bookingQty');
    const pickupRadios = U.qsa('input[name="pickup"]');
    const addressField = U.qs('#bookingAddress');
    const nameInput = U.qs('#bookingName');
    const waInput = U.qs('#bookingWhatsapp');
    const notesInput = U.qs('#bookingNotes');
    const submitBtn = U.qs('#bookingSubmit');

    productSel?.addEventListener('change', e => { state.productId = e.target.value; updateSummary(); });
    daysSel?.addEventListener('change', e => { state.days = Number(e.target.value); updateSummary(); });
    qtyInput?.addEventListener('input', e => {
      const v = Math.max(1, Math.min(20, Number(e.target.value) || 1));
      state.qty = v;
      updateSummary();
    });
    pickupRadios.forEach(r => r.addEventListener('change', e => {
      state.pickup = e.target.value;
      const addrWrap = U.qs('#addressField');
      if (addrWrap) addrWrap.style.display = state.pickup === 'delivery' ? '' : 'none';
      updateSummary();
    }));
    addressField?.addEventListener('input', e => { state.address = e.target.value; updateSummary(); });
    nameInput?.addEventListener('input', e => { state.name = e.target.value; });
    waInput?.addEventListener('input', e => { state.whatsapp = e.target.value; });
    notesInput?.addEventListener('input', e => { state.notes = e.target.value; });
    submitBtn?.addEventListener('click', e => { e.preventDefault(); submitOrder(); });

    updateSummary();
  }

  global.TrentBooking = { init, populateProducts };
})(window);
