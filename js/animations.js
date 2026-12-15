/* =========================================================
   T-RENT — animations.js
   Lightweight scroll reveal, sticky header state, FAQ,
   mobile menu, and optional Three.js hero decoration.
   All functionality must remain intact without WebGL.
   ========================================================= */

(function (global) {
  'use strict';

  const U = global.TrentUtils;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Sticky header state ---------- */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => {
      if (window.scrollY > 8) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Active nav link on scroll ---------- */
  function initActiveNav() {
    const links = U.qsa('.nav-link[data-section]');
    if (!links.length) return;
    const sections = links
      .map(l => document.getElementById(l.getAttribute('data-section')))
      .filter(Boolean);
    if (!sections.length) return;
    const onScroll = () => {
      const pos = window.scrollY + 120;
      let current = sections[0]?.id;
      sections.forEach(sec => {
        if (sec.offsetTop <= pos) current = sec.id;
      });
      links.forEach(l => l.classList.toggle('active', l.getAttribute('data-section') === current));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  function initSmoothScroll() {
    U.qsa('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (!href || href === '#' || href.length < 2) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        // Close mobile menu if open
        const mm = document.querySelector('.mobile-menu');
        if (mm) mm.classList.remove('open');
      });
    });
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    const toggle = U.qs('.nav-toggle');
    const menu = U.qs('.mobile-menu');
    const close = U.qs('.mm-close');
    if (!toggle || !menu) return;
    toggle.addEventListener('click', () => menu.classList.add('open'));
    close?.addEventListener('click', () => menu.classList.remove('open'));
    // Close on link click
    U.qsa('a', menu).forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }

  /* ---------- Scroll reveal ---------- */
  let revealObserver = null;

  function ensureRevealObserver() {
    if (revealObserver || reduced || !('IntersectionObserver' in window)) return revealObserver;
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });
    return revealObserver;
  }

  function observeReveal(root) {
    const scope = root || document;
    const els = U.qsa('.reveal:not(.in)', scope);
    if (!els.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    const obs = ensureRevealObserver();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    els.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 80) {
        el.classList.add('in');
      } else {
        obs.observe(el);
      }
    });
  }

  function initReveal() {
    observeReveal(document);
  }

  /* ---------- FAQ accordion ---------- */
  function initFaq() {
    U.qsa('.faq-item').forEach(item => {
      const q = U.qs('.faq-q', item);
      const a = U.qs('.faq-a', item);
      if (!q || !a) return;
      q.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        // Close others
        U.qsa('.faq-item.open').forEach(other => {
          if (other !== item) {
            other.classList.remove('open');
            const oa = U.qs('.faq-a', other);
            if (oa) oa.style.maxHeight = null;
          }
        });
        item.classList.toggle('open');
        a.style.maxHeight = isOpen ? null : (a.scrollHeight + 'px');
      });
    });
  }

  /* ---------- Three.js hero decoration (optional) ---------- */
  function initHero3D() {
    if (reduced) return;
    const canvas = document.getElementById('hero-3d');
    if (!canvas) return;
    if (typeof THREE === 'undefined') return; // graceful fallback
    let renderer, scene, camera, frameId;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
      camera.position.set(0, 0, 6);

      // Subtle floating geometric shapes (PlayStation symbols)
      const geos = [
        new THREE.TorusGeometry(0.32, 0.08, 12, 32),       // circle
        new THREE.BoxGeometry(0.34, 0.34, 0.34),           // square
        new THREE.ConeGeometry(0.28, 0.5, 4),              // triangle
        new THREE.OctahedronGeometry(0.3, 0)               // cross-ish
      ];
      const palette = [0xD87355, 0x8B865C, 0x0F1B36, 0xD87355];
      const meshes = [];
      for (let i = 0; i < 8; i++) {
        const g = geos[i % geos.length];
        const m = new THREE.MeshBasicMaterial({ color: palette[i % palette.length], transparent: true, opacity: 0.55, wireframe: true });
        const mesh = new THREE.Mesh(g, m);
        mesh.position.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3);
        mesh.userData.speed = 0.2 + Math.random() * 0.4;
        mesh.userData.rotSpeed = (Math.random() - 0.5) * 0.6;
        mesh.userData.floatPhase = Math.random() * Math.PI * 2;
        scene.add(mesh);
        meshes.push(mesh);
      }

      let mouseX = 0, mouseY = 0;
      const onMove = (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      canvas.addEventListener('mousemove', onMove);

      const clock = new THREE.Clock();
      function animate() {
        const t = clock.getElapsedTime();
        meshes.forEach(m => {
          m.rotation.x = t * m.userData.rotSpeed;
          m.rotation.y = t * m.userData.rotSpeed * 0.7;
          m.position.y += Math.sin(t + m.userData.floatPhase) * 0.0025;
        });
        camera.position.x += (mouseX * 0.6 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 0.4 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
        frameId = requestAnimationFrame(animate);
      }
      animate();

      const onResize = () => {
        if (!canvas.clientWidth) return;
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      };
      window.addEventListener('resize', onResize);

      // Pause when offscreen
      const hero = canvas.closest('.hero');
      if (hero && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach(e => {
            if (e.isIntersecting) {
              if (!frameId) animate();
            } else {
              if (frameId) { cancelAnimationFrame(frameId); frameId = null; }
            }
          });
        });
        io.observe(hero);
      }
    } catch (e) {
      console.warn('Three.js init skipped:', e);
      if (canvas) canvas.style.display = 'none';
    }
  }

  /* ---------- Apply business settings to DOM (whatsapp, footer, etc.) ---------- */
  function applySettingsToDom() {
    const s = (global.TrentSettings || global.TrentStorage).get ? (global.TrentSettings ? global.TrentSettings.get() : global.TrentStorage.getSettings()) : null;
    if (!s) return;
    // WhatsApp links
    U.qsa('[data-whatsapp-general]').forEach(el => {
      const link = global.TrentSettings.whatsappLink(s.whatsapp, 'Halo ' + s.businessName + ', saya ingin bertanya soal rental PlayStation.');
      el.setAttribute('href', link);
    });
    // Business name in copyright
    U.qsa('[data-business-name]').forEach(el => { el.textContent = s.businessName; });
    // Contact details
    U.qsa('[data-whatsapp-display]').forEach(el => { el.textContent = '+' + s.whatsapp; });
    U.qsa('[data-instagram]').forEach(el => { el.textContent = '@' + s.instagram; el.setAttribute('href', 'https://instagram.com/' + s.instagram); });
    U.qsa('[data-address]').forEach(el => { el.textContent = s.address; });
    U.qsa('[data-hours]').forEach(el => { el.textContent = s.operatingHours; });
    U.qsa('[data-delivery]').forEach(el => { el.textContent = s.deliveryCoverage; });
    U.qsa('[data-tagline]').forEach(el => { el.textContent = s.tagline; });
    // Hero starting price (console minimum — PS5/PS4/PS3)
    const priceEl = U.qs('[data-hero-price]');
    if (priceEl) {
      const products = global.TrentStorage.getProducts();
      const consoles = products.filter(p => ['ps5','ps4','ps3'].includes(p.category));
      const pool = consoles.length ? consoles : products;
      const min = pool.length ? Math.min(...pool.map(p => p.pricePerDay)) : 0;
      priceEl.textContent = U.formatRupiah(min);
    }
    // FAB
    const fab = U.qs('.fab-whatsapp');
    if (fab) fab.setAttribute('href', global.TrentSettings.whatsappLink(s.whatsapp, 'Halo ' + s.businessName + ', saya tertarik menyewa PlayStation.'));
  }

  function init() {
    initHeader();
    initActiveNav();
    initSmoothScroll();
    initMobileMenu();
    initReveal();
    initFaq();
    applySettingsToDom();
    // Defer Three.js until after layout
    setTimeout(initHero3D, 200);
  }

  global.TrentAnimations = { init, applySettingsToDom, observeReveal };
})(window);
