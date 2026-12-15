/* =========================================================
   T-RENT — app.js
   Main bootstrap for the public website.
   ========================================================= */

(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    // Seed data on first load
    window.TrentStorage.seedIfNeeded();

    // Init modules
    window.TrentAnimations.init();
    window.TrentProducts.init();
    window.TrentBlog.init();
    window.TrentBooking.init();

    // Update copyright year dynamically as fallback
    document.querySelectorAll('[data-year]').forEach(el => {
      el.textContent = new Date().getFullYear();
    });

    console.log('%cT-Rent siap main! 🎮', 'color:#D87355;font-weight:700;font-size:14px;');
  });
})();
