# T-Rent — Website Rental PlayStation

> **Main Lebih Seru, Tanpa Harus Beli!**

T-Rent adalah contoh lengkap website **rental PlayStation** modern, responsif, dan siap deploy. Project ini dibangun dengan **HTML5, CSS3, dan Vanilla JavaScript (ES6+)** tanpa framework apa pun (tanpa React, Vue, Angular, Next.js, npm, atau build tools). Cocok untuk usaha rental lokal Indonesia yang ingin punya website sederhana namun profesional.

---

## Daftar Isi

1. [Pengenalan Project](#1-pengenalan-project)
2. [Fitur](#2-fitur)
3. [Teknologi yang Digunakan](#3-teknologi-yang-digunakan)
4. [Struktur Folder](#4-struktur-folder)
5. [Cara Menjalankan Secara Lokal](#5-cara-menjalankan-secara-lokal)
6. [Cara Mengakses Dashboard Admin](#6-cara-mengakses-dashboard-admin)
7. [Kredensial Admin Demo](#7-kredensial-admin-demo)
8. [Cara Mengubah Nomor WhatsApp](#8-cara-mengubah-nomor-whatsapp)
9. [Cara Mengubah Harga Produk](#9-cara-mengubah-harga-produk)
10. [Cara Menambah atau Menghapus Produk](#10-cara-menambah-atau-menghapus-produk)
11. [Cara Mengelola Artikel Blog](#11-cara-mengelola-artikel-blog)
12. [Cara Mengubah Informasi Bisnis](#12-cara-mengubah-informasi-bisnis)
13. [Cara Reset Data Demo](#13-cara-reset-data-demo)
14. [Keterbatasan localStorage](#14-keterbatasan-localstorage)
15. [Rekomendasi Keamanan untuk Produksi](#15-rekomendasi-keamanan-untuk-produksi)
16. [Instruksi Deployment](#16-instruksi-deployment)

---

## 1. Pengenalan Project

T-Rent menyediakan dua antarmuka utama:

- **Website Publik** (`index.html`) — landing page lengkap dengan katalog produk, kalkulator sewa, integrasi WhatsApp, blog, FAQ, dan testimoni.
- **Dashboard Admin** (`admin.html`) — panel manajemen untuk mengelola produk, blog, pengaturan bisnis, dan harga.

Semua data disimpan di `localStorage` browser, sehingga perubahan langsung tersimpan tanpa server. Cocok untuk demo, prototipe, atau usaha kecil yang dikelola dari satu perangkat.

---

## 2. Fitur

### Website Publik
- Logo & favicon SVG orisinal.
- Navigasi sticky + mobile menu hamburger.
- Hero section dengan animasi floating & dekorasi geometris.
- Three.js opsional untuk dekorasi 3D (dengan fallback statis).
- Strip keunggulan layanan.
- Section fitur dengan 4 kartu.
- **Katalog produk** dengan filter kategori, pencarian, sorting, loading skeleton, empty & error state.
- **Detail produk** dalam modal.
- **Kalkulator sewa** interaktif (produk, durasi, jumlah, pickup/delivery).
- Ringkasan pesanan otomatis.
- **Integrasi WhatsApp** dengan pesan terstruktur Bahasa Indonesia.
- Section "Cara Sewa" 3 langkah.
- Section "Tentang Kami" dengan ringkasan kebijakan.
- Testimoni demo (dengan penanda jelas sebagai konten demonstrasi).
- Blog menampilkan 3 artikel published terbaru.
- **FAQ accordion** interaktif (8 pertanyaan).
- Final CTA.
- Footer lengkap dengan kontak, navigasi, disclaimer trademark, dan **tautan Admin Login** yang diskret.
- Tombol floating WhatsApp.
- Animasi scroll reveal (menghormati `prefers-reduced-motion`).
- SEO: meta tags, Open Graph, structured data, semantic HTML.
- Fully responsive (desktop, tablet, mobile).

### Dashboard Admin
- **Login demo** dengan validasi & show/hide password.
- Peringatan jelas bahwa login ini hanya untuk demo.
- **Layout dashboard profesional**: sidebar 250px + topbar + area konten.
- **Sidebar collapsible** (lipat/expand) di desktop, slide-out drawer di mobile.
- **Topbar** dengan breadcrumb, judul halaman, pesan selamat datang, tanggal saat ini, dan avatar.
- **Dashboard overview**: 4 kartu statistik (Total Produk, Unit Tersedia, Sedang Disewa, Total Artikel).
- **Ringkasan Produk** di dashboard (tabel 5 produk teratas + tombol "Lihat Semua Produk").
- **Aktivitas Terbaru** di dashboard (mencatat aksi admin nyata seperti tambah/edit/hapus produk & blog, simpan pengaturan, login/logout).
- **CRUD Produk** lengkap (tambah, edit, hapus, lihat detail, upload gambar, atur harga/stok/status).
- Filter produk berdasarkan **kategori** dan **status** + pencarian.
- Upload gambar dengan validasi tipe & ukuran, otomatis dikompres.
- **CRUD Blog** lengkap (tambah, edit, hapus, toggle publish/draft).
- Filter blog berdasarkan **status** + pencarian.
- **Pengaturan Bisnis** terorganisir dalam 4 section: Informasi Bisnis, Kontak & Sosial Media, Alamat & Area Layanan, Kebijakan Penyewaan.
- **Pengaturan Harga** terorganisir: Diskon Durasi Sewa + Biaya Tambahan.
- Konfirmasi sebelum hapus atau reset.
- Toast notifications.
- Tombol reset data demo.
- Logout.

---

## 3. Teknologi yang Digunakan

- **HTML5** semantic.
- **CSS3** dengan custom properties (design tokens), grid, flexbox.
- **Vanilla JavaScript ES6+** (modular, tanpa framework).
- **Three.js r128** via CDN (opsional, dekorasi hero — semua fungsi tetap jalan tanpa WebGL).
- **Google Fonts**: Bricolage Grotesque (heading), Plus Jakarta Sans (body).
- **localStorage** untuk penyimpanan data.

Tidak ada dependency npm, tidak ada build step.

---

## 4. Struktur Folder

```
t-rent/
├── index.html              # Website publik
├── admin.html              # Dashboard admin
├── README.md               # Dokumentasi ini
├── vercel.json             # Konfigurasi Vercel
├── netlify.toml            # Konfigurasi Netlify
├── .nojekyll               # Menonaktifkan Jekyll untuk GitHub Pages
│
├── assets/
│   ├── images/
│   │   ├── logo.svg                # Logo untuk background terang
│   │   ├── logo-light.svg          # Logo untuk background gelap
│   │   ├── logo-icon.svg           # Icon logo saja
│   │   ├── favicon.svg             # Favicon
│   │   └── products/               # Ilustrasi SVG produk & blog
│   └── icons/                      # Ikon kategori (opsional)
│
├── css/
│   ├── style.css           # Style utama website publik
│   ├── admin.css           # Style dashboard admin
│   └── responsive.css      # Media queries untuk semua breakpoint
│
└── js/
    ├── app.js              # Bootstrap website publik
    ├── admin.js            # Logika dashboard admin (login, CRUD, settings)
    ├── products.js         # Render katalog, filter, search, sort, modal
    ├── booking.js          # Kalkulator sewa & integrasi WhatsApp
    ├── blog.js             # Render blog publik
    ├── storage.js          # Layer data localStorage + seed data
    ├── settings.js         # Get/set settings & komputasi harga
    ├── utils.js            # Helper (escapeHtml, formatRupiah, toast, dll)
    └── animations.js       # Scroll reveal, header sticky, Three.js opsional
```

---

## 5. Cara Menjalankan Secara Lokal

Karena project ini 100% static, cukup buka `index.html` di browser. Namun beberapa fitur (Three.js, lazy load) bekerja optimal lewat HTTP server lokal.

**Opsi A — Buka langsung:**

1. Ekstrak `t-rent.zip`.
2. Buka folder `t-rent`.
3. Klik dua kali `index.html`.

**Opsi B — Jalankan dengan HTTP server (direkomendasikan):**

```bash
# Python 3
cd t-rent
python3 -m http.server 8080

# atau Node.js
npx serve .
```

Lalu buka `http://localhost:8080` di browser.

Untuk admin: `http://localhost:8080/admin.html`.

---

## 6. Cara Mengakses Dashboard Admin

1. Buka `admin.html` di browser, atau klik tautan "Admin Dashboard" di footer website publik.
2. Anda akan diarahkan ke halaman login.
3. Masukkan kredensial demo (lihat bagian berikutnya).
4. Setelah login, sidebar akan muncul dengan menu: Dashboard, Kelola Produk, Kelola Blog, Pengaturan Bisnis, Pengaturan Harga, Reset Data Demo, dan Logout.

---

## 7. Kredensial Admin Demo

- **Username:** `admin`
- **Password:** `admin123`

> ⚠ **PENTING:** Sistem login ini hanya untuk demonstrasi. Data autentikasi disimpan di browser dan **tidak aman** untuk penggunaan bisnis sebenarnya. Untuk produksi, gunakan backend dengan autentikasi yang benar (lihat bagian 15).

---

## 8. Cara Mengubah Nomor WhatsApp

1. Login ke dashboard admin.
2. Buka menu **Pengaturan Bisnis**.
3. Cari field **Nomor WhatsApp**.
4. Masukkan nomor dalam format internasional tanpa `+` atau spasi, contoh: `6281234567890`.
5. Klik **Simpan Pengaturan**.

Semua tombol WhatsApp di website publik (header, FAB, final CTA, footer) otomatis memakai nomor baru.

---

## 9. Cara Mengubah Harga Produk

1. Login ke dashboard admin.
2. Buka menu **Kelola Produk**.
3. Klik ikon edit (pensil) pada produk yang ingin diubah.
4. Ubah **Harga / Hari**, **Harga 3 Hari**, atau **Harga 7 Hari**.
   - Jika harga 3 hari / 7 hari dikosongkan, sistem otomatis memakai diskon dari **Pengaturan Harga**.
5. Klik **Simpan Perubahan**.

Untuk mengubah diskon global sewa 3 hari / 7 hari:

1. Buka menu **Pengaturan Harga**.
2. Atur persentase diskon (0–100%).
3. Klik **Simpan Pengaturan Harga**.

---

## 10. Cara Menambah atau Menghapus Produk

**Menambah produk:**

1. Login → **Kelola Produk** → klik **+ Tambah Produk**.
2. Isi semua field wajib: nama, kategori, deskripsi, harga/hari.
3. (Opsional) Unggah gambar produk (PNG/JPG/WebP/SVG, maks 2MB). Gambar akan dikompresi otomatis.
4. Atur stok, status ketersediaan, dan aksesori.
5. Klik **Tambah Produk**.

**Menghapus produk:**

1. Klik ikon hapus (tempat sampah) pada baris produk.
2. Konfirmasi dialog akan muncul.
3. Klik **Hapus** untuk mengonfirmasi.

Produk dengan status **Sedang Disewa** tidak bisa dipesan dari website publik (tombol sewa disabled).

---

## 11. Cara Mengelola Artikel Blog

1. Login → **Kelola Blog** → klik **+ Tulis Artikel**.
2. Isi judul, tanggal, ringkasan, dan konten lengkap.
3. Unggah thumbnail (opsional, maks 2MB).
4. Pilih status: **Draft** atau **Published**.
5. Klik **Tambah Artikel** atau **Simpan**.

Hanya artikel berstatus **Published** yang muncul di website publik. Untuk mengubah status: klik ikon mata pada baris artikel (toggle publish/draft).

---

## 12. Cara Mengubah Informasi Bisnis

1. Login → **Pengaturan Bisnis**.
2. Edit field yang ingin diubah:
   - Nama bisnis, tagline.
   - Nomor WhatsApp, username Instagram, email.
   - Jam operasional, alamat.
   - Cakupan antar-jemput, catatan biaya antar-jemput.
   - Biaya keterlambatan per hari.
   - Metode pembayaran (pisahkan dengan koma).
   - Kebijakan sewa (satu per baris).
3. Klik **Simpan Pengaturan**.

Semua perubahan langsung tercermin di website publik (footer, kontak, modal produk, kalkulator).

---

## 13. Cara Reset Data Demo

1. Login → klik **Reset Data Demo** di sidebar.
2. Konfirmasi dialog peringatan akan muncul.
3. Klik **Reset Sekarang**.

Semua produk, blog, pengaturan, dan harga akan dikembalikan ke data awal. Tindakan ini tidak bisa dibatalkan.

---

## 14. Keterbatasan localStorage

> ⚠ **PENTING:** Versi ini adalah demonstrasi frontend, bukan backend multi-user production.

- **Browser-specific:** Perubahan yang dibuat di satu browser tidak otomatis tersinkron ke perangkat atau pengunjung lain.
- **Kapasitas terbatas:** Biasanya 5–10 MB per origin. Gambar yang diupload akan dikompresi otomatis untuk menghemat ruang.
- **Tidak ada akun pengguna:** Setiap pengunjung melihat data dari localStorage mereka sendiri. Pengunjung baru akan melihat data seed awal.
- **Tidak aman untuk data sensitif:** Jangan simpan data pelanggan sensitif di localStorage.

Untuk fungsionalitas multi-user sebenarnya, sambungkan layer data ke backend seperti **Supabase**, **Firebase**, atau API custom. Struktur `js/storage.js` sudah dimodularisasi sehingga penggantian backend cukup mengganti isi modul tersebut tanpa membongkar UI.

---

## 15. Rekomendasi Keamanan untuk Produksi

Sebelum menggunakan T-Rent untuk bisnis sungguhan:

1. **Ganti autentikasi demo** dengan backend yang aman (Supabase Auth, Firebase Auth, atau Auth0).
2. **Pindahkan data** dari localStorage ke database (Supabase Postgres, Firebase Firestore, dll).
3. **Validasi server-side:** Janganandalkan validasi client-side saja.
4. **Hindari menyimpan kredensial** di kode frontend.
5. **Aktifkan HTTPS** (Vercel & Netlify sudah otomatis; untuk GitHub Pages juga sudah HTTPS).
6. **Pertimbangkan rate limiting** untuk endpoint pemesanan jika dipindahkan ke backend.
7. **Backup data** secara berkala.
8. **Pisahkan admin** dari publik dengan route yang dilindungi middleware auth server-side.
9. **Sanitize input** di backend sebelum menyimpan ke database.
10. **Hapus pesan warning demo** setelah sistem produksi siap.

---

## 16. Instruksi Deployment

Project ini siap deploy tanpa perubahan kode ke **Vercel**, **Netlify**, atau **GitHub Pages**. Gunakan relative asset paths (sudah diatur).

### Vercel

1. Push project ke repository GitHub.
2. Buka [vercel.com](https://vercel.com) → login → **New Project**.
3. **Import** repository GitHub kamu.
4. **Framework preset:** `Other`.
5. **Build Command:** kosong (tidak ada build step).
6. **Output Directory:** kosong (root).
7. Klik **Deploy**.

`vercel.json` sudah disertakan dengan `cleanUrls: true` dan security headers.

### Netlify

1. Push project ke repository GitHub.
2. Buka [netlify.com](https://netlify.com) → login → **Add new site** → **Import an existing project**.
3. Pilih repository.
4. **Publish directory:** `.` (root project).
5. **Build command:** kosong.
6. Klik **Deploy**.

`netlify.toml` sudah disertakan dengan security headers.

### GitHub Pages

1. Push project ke repository GitHub (branch `main`).
2. Buka **Settings** repository.
3. Navigasi ke **Pages** (sidebar kiri).
4. **Build and deployment → Source:** pilih **Deploy from a branch**.
5. **Branch:** pilih `main` dan folder `/ (root)`.
6. Klik **Save**.
7. Tunggu beberapa menit, situs akan tersedia di `https://<username>.github.io/<repository>/`.

File `.nojekyll` sudah disertakan agar folder `_` dan struktur file tidak diproses oleh Jekyll.

---

## Lisensi & Trademark

© 2026 T-Rent. Semua hak dilindungi.

**PlayStation** merupakan merek dagang Sony Interactive Entertainment. T-Rent adalah usaha rental independen dan tidak berafiliasi dengan Sony. Logo T-Rent adalah karya orisinal yang tidak meniru logo Sony/PlayStation.

Project ini disediakan untuk tujuan demonstrasi dan pembelajaran.
