/* =========================================================
   T-RENT — utils.js
   Pure helper functions: escaping, formatting, validation,
   DOM helpers, debounce, toast notifications.
   ========================================================= */

(function (global) {
  'use strict';

  const Utils = {
    /* ---------- Safe rendering ---------- */
    /**
     * Escape HTML special characters to prevent XSS when inserting
     * untrusted strings via innerHTML.
     */
    escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    /**
     * Create an element from an HTML string using a template tag,
     * returning the first child element. Safer than direct innerHTML
     * assignment for templated content.
     */
    htmlToFragment(html) {
      const tpl = document.createElement('template');
      tpl.innerHTML = html.trim();
      return tpl.content.cloneNode(true);
    },

    /* ---------- Formatting ---------- */
    formatRupiah(num) {
      const n = Number(num) || 0;
      return 'Rp ' + n.toLocaleString('id-ID');
    },

    formatDate(iso) {
      if (!iso) return '';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      const months = ['Januari','Februari','Maret','April','Mei','Juni',
                      'Juli','Agustus','September','Oktober','November','Desember'];
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    },

    /* ---------- Validation ---------- */
    isValidWhatsapp(number) {
      // Accepts 08..., +62..., 62..., 08xx-xxxx-xxxx etc.
      const cleaned = String(number).replace(/[\s\-().]/g, '');
      return /^(\+62|62|0)8[1-9]\d{6,11}$/.test(cleaned);
    },

    normalizeWhatsapp(number) {
      let cleaned = String(number).replace(/[\s\-().]/g, '');
      if (cleaned.startsWith('+62')) cleaned = '62' + cleaned.slice(3);
      else if (cleaned.startsWith('0')) cleaned = '62' + cleaned.slice(1);
      return cleaned;
    },

    isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
    },

    isImageFile(file) {
      return file && /^image\/(png|jpe?g|gif|webp|svg\+xml)$/i.test(file.type);
    },

    /* ---------- Misc ---------- */
    debounce(fn, wait) {
      let t;
      return function (...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), wait || 200);
      };
    },

    uid(prefix) {
      return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    },

    qs(sel, ctx) { return (ctx || document).querySelector(sel); },
    qsa(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); },

    /* ---------- Toast notifications ---------- */
    toast(message, type) {
      let container = document.querySelector('.toast-container');
      if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
      }
      const t = document.createElement('div');
      t.className = 'toast ' + (type || 'info');
      const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>'
      };
      t.innerHTML = '<span class="ic">' + (icons[type] || icons.info) + '</span><span>' + Utils.escapeHtml(message) + '</span>';
      container.appendChild(t);
      requestAnimationFrame(() => t.classList.add('show'));
      setTimeout(() => {
        t.classList.remove('show');
        setTimeout(() => t.remove(), 400);
      }, 3200);
    },

    /* ---------- Read file as data URL (for image previews) ---------- */
    readFileAsDataURL(file) {
      return new Promise((resolve, reject) => {
        if (!file) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
    },

    /**
     * Downscale an image file via canvas to keep localStorage usage
     * reasonable. Returns a JPEG data URL.
     */
    async compressImage(file, maxSize, quality) {
      maxSize = maxSize || 640;
      quality = quality || 0.82;
      if (!file || !FileReader || !document.createElement('canvas').toBlob) {
        return await Utils.readFileAsDataURL(file);
      }
      const dataUrl = await Utils.readFileAsDataURL(file);
      return await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > height && width > maxSize) {
            height = Math.round(height * maxSize / width);
            width = maxSize;
          } else if (height > maxSize) {
            width = Math.round(width * maxSize / height);
            height = maxSize;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          try {
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch (e) {
            resolve(dataUrl);
          }
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      });
    }
  };

  global.TrentUtils = Utils;
})(window);
