/* =========================================================
   T-RENT — settings.js
   Wraps Storage settings/pricing and provides helpers
   to compute rental prices based on admin configuration.
   ========================================================= */

(function (global) {
  'use strict';

  const S = global.TrentStorage;
  const U = global.TrentUtils;

  const Settings = {
    get() { return S.getSettings(); },
    save(obj) {
      const ok = S.saveSettings(obj);
      if (ok) U.toast('Pengaturan bisnis tersimpan.', 'success');
      return ok;
    },

    getPricing() { return S.getPricing(); },
    savePricing(obj) {
      const ok = S.savePricing(obj);
      if (ok) U.toast('Pengaturan harga tersimpan.', 'success');
      return ok;
    },

    /* ---------- Price computation ---------- */
    /**
     * Compute the total rental price for a product given a duration.
     * @param {Object} product - product record
     * @param {number} days - 1, 3 or 7
     * @param {number} qty - quantity
     * @returns {Object} { total, breakdown }
     */
    computePrice(product, days, qty) {
      days = Number(days) || 1;
      qty = Number(qty) || 1;
      if (!product) return { total: 0, breakdown: { base: 0, discount: 0, subtotal: 0 } };

      const pricing = this.getPricing();
      const daily = Number(product.pricePerDay) || 0;
      let perUnit = daily * days;
      let discountRate = 0;

      // If admin set explicit 3-day or 7-day price, use it
      if (days === 3 && Number(product.price3Days) > 0) {
        perUnit = Number(product.price3Days);
      } else if (days === 7 && Number(product.price7Days) > 0) {
        perUnit = Number(product.price7Days);
      } else {
        if (days === 3) discountRate = Number(pricing.threeDayDiscount) || 0;
        if (days === 7) discountRate = Number(pricing.sevenDayDiscount) || 0;
      }

      const base = perUnit;
      const discount = Math.round(base * discountRate);
      const subtotal = base - discount;
      const total = subtotal * qty;

      return {
        total,
        breakdown: {
          daily,
          days,
          base,
          discountRate,
          discount,
          subtotal,
          qty
        }
      };
    },

    /* ---------- WhatsApp helpers ---------- */
    whatsappLink(number, message) {
      const cleaned = U.normalizeWhatsapp(number);
      return 'https://wa.me/' + cleaned + '?text=' + encodeURIComponent(message);
    },

    generalWhatsappLink() {
      const s = this.get();
      const msg = 'Halo ' + s.businessName + ', saya tertarik untuk menyewa PlayStation. Boleh minta informasi lebih lanjut?';
      return this.whatsappLink(s.whatsapp, msg);
    }
  };

  global.TrentSettings = Settings;
})(window);
