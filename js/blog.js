/* =========================================================
   T-RENT — blog.js
   Renders published blog posts on the public website.
   ========================================================= */

(function (global) {
  'use strict';

  const S = global.TrentStorage;
  const U = global.TrentUtils;

  function render() {
    const grid = U.qs('#blogGrid');
    if (!grid) return;
    const posts = S.getPublishedBlog().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
    if (!posts.length) {
      grid.innerHTML = '<div class="state-block" style="grid-column:1/-1;"><p>Belum ada berita atau promo terbaru.</p></div>';
      return;
    }
    grid.innerHTML = posts.map(p => cardHtml(p)).join('');
    if (global.TrentAnimations && typeof global.TrentAnimations.observeReveal === 'function') {
      global.TrentAnimations.observeReveal(grid);
    } else {
      U.qsa('.reveal', grid).forEach(el => el.classList.add('in'));
    }
    U.qsa('[data-post-id]', grid).forEach(btn => {
      btn.addEventListener('click', () => openPost(btn.getAttribute('data-post-id')));
    });
  }

  function cardHtml(p) {
    return ''
      + '<article class="blog-card reveal">'
      + '  <div class="blog-media"><img src="' + U.escapeHtml(p.image) + '" alt="' + U.escapeHtml(p.title) + '" loading="lazy"></div>'
      + '  <div class="blog-body">'
      + '    <div class="blog-meta">'
      + '      <span class="badge badge-category">' + U.escapeHtml(U.formatDate(p.date)) + '</span>'
      + '    </div>'
      + '    <h3>' + U.escapeHtml(p.title) + '</h3>'
      + '    <p class="blog-excerpt">' + U.escapeHtml(p.excerpt) + '</p>'
      + '    <button class="blog-readmore" data-post-id="' + U.escapeHtml(p.id) + '">'
      + '      Baca Selengkapnya '
      + '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
      + '    </button>'
      + '  </div>'
      + '</article>';
  }

  function openPost(id) {
    const p = S.getBlog().find(b => b.id === id);
    if (!p) { U.toast('Artikel tidak ditemukan.', 'error'); return; }
    const overlay = U.qs('#blogModal');
    if (!overlay) return;
    const body = U.qs('#blogModalBody');
    if (!body) return;
    body.innerHTML = ''
      + '<div class="modal" style="max-width: 720px;">'
      + '  <button class="modal-close" data-close-blog aria-label="Tutup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M18 6L6 18M6 6l12 12"/></svg></button>'
      + '  <div class="modal-media" style="aspect-ratio: 16/9;"><img src="' + U.escapeHtml(p.image) + '" alt="' + U.escapeHtml(p.title) + '"></div>'
      + '  <div class="modal-body">'
      + '    <div class="blog-meta"><span class="badge badge-category">' + U.escapeHtml(U.formatDate(p.date)) + '</span></div>'
      + '    <h2 style="margin-bottom: 14px;">' + U.escapeHtml(p.title) + '</h2>'
      + '    <p style="color: var(--text-muted); line-height: 1.7; white-space: pre-line;">' + U.escapeHtml(p.content) + '</p>'
      + '  </div>'
      + '</div>';
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    U.qs('[data-close-blog]', body)?.addEventListener('click', closePost);
  }

  function closePost() {
    const overlay = U.qs('#blogModal');
    if (overlay) {
      overlay.classList.remove('open');
      const body = U.qs('#blogModalBody');
      if (body) body.innerHTML = '';
    }
    document.body.style.overflow = '';
  }

  function init() {
    render();
    const overlay = U.qs('#blogModal');
    if (overlay) {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closePost();
      });
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closePost();
    });
  }

  global.TrentBlog = { init, render };
})(window);
