/* =========================================================
   T-RENT — storage.js
   Centralized localStorage data layer with seed data.
   Designed to be swapped for Supabase/Firebase later by
   replacing only this module's internals.
   ========================================================= */

(function (global) {
  'use strict';

  const KEYS = {
    PRODUCTS:  'trent_products',
    BLOG:      'trent_blog',
    SETTINGS:  'trent_settings',
    PRICING:   'trent_pricing',
    AUTH:      'trent_auth',
    ACTIVITY:  'trent_activity',
    SEEDED:    'trent_seeded_v2'
  };

  const U = global.TrentUtils;

  /* ---------- Default Settings ---------- */
  const DEFAULT_SETTINGS = {
    businessName: 'T-Rent',
    tagline: 'Main Lebih Seru, Tanpa Harus Beli!',
    whatsapp: '6281234567890',
    instagram: 't.rent.id',
    email: 'halo@t-rent.id',
    address: 'Jl. Gaming Raya No. 12, Makassar, Sulawesi Selatan 90111',
    operatingHours: 'Senin – Minggu, 09.00 – 21.00 WITA',
    deliveryCoverage: 'Kota Makassar dan sekitarnya (radius ±15 km).',
    deliveryFeeNote: 'Biaya antar-jemput disesuaikan jarak (Rp 0 – Rp 25.000).',
    rentalPolicies: [
      'Pelanggan menyerahkan identitas diri yang berlaku sebagai jaminan sewa sesuai kebijakan pemilik.',
      'Layanan antar dan jemput tersedia dalam area layanan.',
      'Biaya antar-jemput tergantung jarak.',
      'Pembayaran via transfer bank, e-wallet, atau tunai.',
      'Keterlambatan pengembalian dikenakan biaya tambahan.',
      'Kerusakan dan kehilangan mengikuti kesepakatan sewa.'
    ],
    lateReturnFee: 25000,
    paymentMethods: ['Transfer Bank', 'E-Wallet (Dana/OVO/GoPay)', 'Tunai'],
    copyright: '© 2026 T-Rent. Semua hak dilindungi.'
  };

  /* ---------- Default Pricing ---------- */
  const DEFAULT_PRICING = {
    threeDayDiscount: 0.10,   // 10% off for 3 days
    sevenDayDiscount: 0.20,   // 20% off for 7 days
    extraControllerFee: 20000,
    gamePackageFee: 15000
  };

  /* ---------- Default Products ---------- */
  const DEFAULT_PRODUCTS = [
    {
      id: 'ps3',
      name: 'PlayStation 3 Slim (Paket Hemat)',
      category: 'ps3',
      description: 'Konsol klasik favorit untuk nostalgia dan main bareng hemat. Sudah terisi puluhan game populer PS3 dan siap langsung main.',
      pricePerDay: 8000,
      price3Days: 0,
      price7Days: 0,
      stock: 4,
      availability: 'available',
      image: 'assets/images/products/ps3.svg',
      accessories: ['2 DualShock 3 Controller', 'Kabel HDMI/AV', 'Kabel Power', 'Koleksi game PS3', 'Panduan pemakaian']
    },
    {
      id: 'ps3-superslim',
      name: 'PlayStation 3 Super Slim',
      category: 'ps3',
      description: 'Versi PS3 lebih ringkas dan hemat daya dengan ruang penyimpanan lebih besar untuk koleksi game klasik & bola.',
      pricePerDay: 15000,
      price3Days: 0,
      price7Days: 0,
      stock: 2,
      availability: 'limited',
      image: 'assets/images/products/ps3.svg',
      accessories: ['2 DualShock 3 Controller', 'Kabel HDMI', 'Kabel Power', '2 Game pilihan', 'Panduan pemakaian']
    },
    {
      id: 'ps4-slim',
      name: 'PlayStation 4 Slim',
      category: 'ps4',
      description: 'Konsol andalan dengan ribuan judul game. Pilihan terjangkau untuk main bareng teman dan keluarga.',
      pricePerDay: 75000,
      price3Days: 0,
      price7Days: 0,
      stock: 5,
      availability: 'available',
      image: 'assets/images/products/ps4-slim.svg',
      accessories: ['2 DualShock 4 Controller', 'Kabel HDMI', 'Kabel Power', '1 Game pilihan', 'Panduan pemakaian']
    },
    {
      id: 'ps4-pro',
      name: 'PlayStation 4 Pro',
      category: 'ps4',
      description: 'PS4 dengan performa lebih tinggi, mendukung 4K untuk game tertentu. Pilihan tepat untuk TV 4K.',
      pricePerDay: 90000,
      price3Days: 0,
      price7Days: 0,
      stock: 2,
      availability: 'available',
      image: 'assets/images/products/ps4-pro.svg',
      accessories: ['2 DualShock 4 Controller', 'Kabel HDMI', 'Kabel Power', '1 Game pilihan', 'Panduan pemakaian']
    },
    {
      id: 'ps5-digital',
      name: 'PlayStation 5 Digital Edition',
      category: 'ps5',
      description: 'Versi PS5 tanpa disc drive, lebih ringkas. Ideal untuk yang sudah memiliki koleksi game digital.',
      pricePerDay: 110000,
      price3Days: 0,
      price7Days: 0,
      stock: 2,
      availability: 'limited',
      image: 'assets/images/products/ps5-digital.svg',
      accessories: ['2 DualSense Controller', 'Kabel HDMI 2.1', 'Kabel Power', '1 Game digital', 'Panduan pemakaian']
    },
    {
      id: 'ps5-slim',
      name: 'PlayStation 5 Slim',
      category: 'ps5',
      description: 'Konsol generasi terbaru dengan performa tinggi, SSD super cepat, dan dukungan 4K. Cocok untuk pengalaman gaming premium di rumah.',
      pricePerDay: 120000,
      price3Days: 0,  // 0 = auto from discount
      price7Days: 0,
      stock: 3,
      availability: 'available',
      image: 'assets/images/products/ps5-slim.svg',
      accessories: ['2 DualSense Controller', 'Kabel HDMI 2.1', 'Kabel Power', '1 Game pilihan', 'Panduan pemakaian']
    },
    {
      id: 'dualsense',
      name: 'Additional DualSense Controller',
      category: 'controller',
      description: 'Controller tambahan PS5 dengan haptic feedback dan adaptive trigger. Main 4 pemain jadi makin seru.',
      pricePerDay: 20000,
      price3Days: 0,
      price7Days: 0,
      stock: 6,
      availability: 'available',
      image: 'assets/images/products/dualsense.svg',
      accessories: ['Kabel pengisi daya USB-C']
    },
    {
      id: 'dualshock4',
      name: 'Additional DualShock 4 Controller',
      category: 'controller',
      description: 'Controller tambahan PS4 untuk bermain multiplayer. Tersedia beberapa pilihan warna.',
      pricePerDay: 20000,
      price3Days: 0,
      price7Days: 0,
      stock: 4,
      availability: 'available',
      image: 'assets/images/products/dualshock4.svg',
      accessories: ['Kabel pengisi daya micro-USB']
    },
    {
      id: 'headset',
      name: 'Gaming Headset',
      category: 'controller',
      description: 'Headset gaming dengan suara jernih dan mikrofon noise cancelling. Nikmati audio game secara immersive.',
      pricePerDay: 20000,
      price3Days: 0,
      price7Days: 0,
      stock: 3,
      availability: 'available',
      image: 'assets/images/products/headset.svg',
      accessories: ['Kabel audio 3.5mm']
    },
    {
      id: 'game-football',
      name: 'Paket Game Football',
      category: 'game',
      description: 'Paket game sepak bola populer. Cocok untuk turnamen bareng teman.',
      pricePerDay: 15000,
      price3Days: 0,
      price7Days: 0,
      stock: 8,
      availability: 'available',
      image: 'assets/images/products/game-football.svg',
      accessories: ['1 DVD/Blu-ray game sepak bola']
    },
    {
      id: 'game-racing',
      name: 'Paket Game Racing',
      category: 'game',
      description: 'Paket game balap seru. Rasakan sensasi kecepatan di layar.',
      pricePerDay: 15000,
      price3Days: 0,
      price7Days: 0,
      stock: 5,
      availability: 'available',
      image: 'assets/images/products/game-racing.svg',
      accessories: ['1 DVD/Blu-ray game balap']
    },
    {
      id: 'game-adventure',
      name: 'Paket Game Adventure',
      category: 'game',
      description: 'Paket game petualangan untuk pengalaman cerita yang memikat.',
      pricePerDay: 15000,
      price3Days: 0,
      price7Days: 0,
      stock: 4,
      availability: 'limited',
      image: 'assets/images/products/game-adventure.svg',
      accessories: ['1 DVD/Blu-ray game petualangan']
    },
    {
      id: 'game-fighting',
      name: 'Paket Game Fighting',
      category: 'game',
      description: 'Paket game pertarungan untuk duel seru antar pemain.',
      pricePerDay: 15000,
      price3Days: 0,
      price7Days: 0,
      stock: 3,
      availability: 'available',
      image: 'assets/images/products/game-fighting.svg',
      accessories: ['1 DVD/Blu-ray game pertarungan']
    },
    {
      id: 'game-family',
      name: 'Paket Game Family',
      category: 'game',
      description: 'Paket game keluarga yang cocok untuk semua usia. Seru untuk akhir pekan.',
      pricePerDay: 15000,
      price3Days: 0,
      price7Days: 0,
      stock: 6,
      availability: 'available',
      image: 'assets/images/products/game-family.svg',
      accessories: ['1 DVD/Blu-ray game keluarga']
    }
  ];

  /* ---------- Default Blog Posts ---------- */
  const DEFAULT_BLOG = [
    {
      id: 'blog-promo-weekend',
      title: 'Sewa PS3 Mulai Rp 8.000 & Diskon 15% PS5 Weekend!',
      excerpt: 'Main makin hemat mulai Rp 8.000 untuk PS3 dan nikmati diskon 15% sewa PS5 setiap Sabtu & Minggu.',
      content: 'Akhir pekan makin seru bersama T-Rent! Kini tersedia paket hemat sewa PlayStation 3 mulai dari Rp 8.000, serta promo diskon 15% untuk sewa PlayStation 5 Slim setiap hari Sabtu dan Minggu. Cukup pesan melalui WhatsApp dan sebutkan kode PROMOWEEKEND. Promo terbatas pada stok yang tersedia — buruan booking sebelum kehabisan!',
      image: 'assets/images/products/blog-promo.svg',
      date: '2026-12-10',
      status: 'published'
    },
    {
      id: 'blog-new-game',
      title: 'Koleksi Game Baru Sudah Tersedia!',
      excerpt: 'Koleksi game T-Rent kini bertambah dengan judul-judul terbaru untuk PS5, PS4, dan PS3.',
      content: 'Selamat datang di update koleksi T-Rent! Kami telah menambahkan berbagai judul game terbaru dan terfavorit untuk PlayStation 5, PlayStation 4, hingga PlayStation 3. Mulai dari game sepak bola, balapan, pertarungan, hingga game keluarga. Cek katalog produk untuk memilih paket game favoritmu bersamaan dengan sewa konsol.',
      image: 'assets/images/products/blog-new-game.svg',
      date: '2026-12-05',
      status: 'published'
    },
    {
      id: 'blog-schedule-libur',
      title: 'Jadwal Layanan & Antar-Jemput Libur Panjang',
      excerpt: 'Informasi jam operasional dan layanan antar-jemput T-Rent selama periode libur panjang.',
      content: 'Untuk menyambut libur panjang mendatang, T-Rent tetap melayani sewa PlayStation setiap hari pukul 09.00 – 21.00 WITA. Layanan antar-jemput tersedia untuk area layanan kami. Pastikan kamu melakukan pemesanan lebih awal melalui kalkulator sewa atau WhatsApp agar unit pilihanmu langsung kami siapkan!',
      image: 'assets/images/products/blog-schedule.svg',
      date: '2026-11-28',
      status: 'published'
    }
  ];

  /* ---------- Generic read/write ---------- */
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.warn('T-Rent storage: gagal membaca', key, e);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('T-Rent storage: gagal menulis', key, e);
      U.toast('Penyimpanan penuh atau gagal menyimpan data.', 'error');
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(key);
  }

  /* ---------- Seed ---------- */
  function seedIfNeeded() {
    if (!localStorage.getItem(KEYS.SEEDED)) {
      localStorage.removeItem('trent_seeded_v1');
      write(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
      write(KEYS.BLOG, DEFAULT_BLOG);
      write(KEYS.SETTINGS, DEFAULT_SETTINGS);
      write(KEYS.PRICING, DEFAULT_PRICING);
      localStorage.setItem(KEYS.SEEDED, '1');
    }
  }

  function resetAll() {
    Object.values(KEYS).forEach(k => { if (k !== KEYS.AUTH) remove(k); });
    seedIfNeeded();
  }

  /* ---------- Public API ---------- */
  const Storage = {
    KEYS,
    DEFAULTS: {
      settings: DEFAULT_SETTINGS,
      pricing: DEFAULT_PRICING,
      products: DEFAULT_PRODUCTS,
      blog: DEFAULT_BLOG
    },

    seedIfNeeded,
    resetAll,

    /* Products */
    getProducts() { return read(KEYS.PRODUCTS, DEFAULT_PRODUCTS.slice()); },
    saveProducts(arr) { return write(KEYS.PRODUCTS, arr); },
    getProduct(id) { return this.getProducts().find(p => p.id === id) || null; },
    upsertProduct(product) {
      const list = this.getProducts();
      const idx = list.findIndex(p => p.id === product.id);
      if (idx >= 0) list[idx] = product;
      else list.push(product);
      return write(KEYS.PRODUCTS, list);
    },
    deleteProduct(id) {
      const list = this.getProducts().filter(p => p.id !== id);
      return write(KEYS.PRODUCTS, list);
    },

    /* Blog */
    getBlog() { return read(KEYS.BLOG, DEFAULT_BLOG.slice()); },
    getPublishedBlog() { return this.getBlog().filter(p => p.status === 'published'); },
    saveBlog(arr) { return write(KEYS.BLOG, arr); },
    upsertPost(post) {
      const list = this.getBlog();
      const idx = list.findIndex(p => p.id === post.id);
      if (idx >= 0) list[idx] = post;
      else list.push(post);
      return write(KEYS.BLOG, list);
    },
    deletePost(id) {
      const list = this.getBlog().filter(p => p.id !== id);
      return write(KEYS.BLOG, list);
    },

    /* Settings */
    getSettings() { return read(KEYS.SETTINGS, DEFAULT_SETTINGS); },
    saveSettings(obj) { return write(KEYS.SETTINGS, obj); },

    /* Pricing */
    getPricing() { return read(KEYS.PRICING, DEFAULT_PRICING); },
    savePricing(obj) { return write(KEYS.PRICING, obj); },

    /* Activity log */
    getActivity() { return read(KEYS.ACTIVITY, []); },
    addActivity(type, title) {
      const list = this.getActivity();
      list.unshift({
        id: U.uid('act'),
        type,
        title,
        at: new Date().toISOString()
      });
      // Keep only last 20 entries
      const trimmed = list.slice(0, 20);
      return write(KEYS.ACTIVITY, trimmed);
    },
    clearActivity() { remove(KEYS.ACTIVITY); },

    /* Auth (demo only) */
    getAuth() { return read(KEYS.AUTH, null); },
    setAuth(val) { if (val === null) remove(KEYS.AUTH); else write(KEYS.AUTH, val); }
  };

  global.TrentStorage = Storage;
})(window);
