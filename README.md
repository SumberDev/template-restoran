# Dapur Laguna: Template Website dan Manajemen Restoran

Template **website restoran + panel admin** berbasis **Vue 3**, **Vite**, **Vue Router**, **Tailwind CSS v4**, dan **Three.js**, bertema "Koral Laguna" (koral dan teal, matahari dan ombak geometris).
Seluruhnya statis: tidak butuh server backend maupun database. Data di dalam template adalah **data contoh (dummy)** yang bisa Anda ganti dengan data dari API Anda sendiri.

Isi template:

- **Website untuk pelanggan** (`/`): hero 3D layar penuh (piring dengan cloche logam yang terangkat, kamera berjalan mengikuti scroll), papan menu bertab dengan harga Rupiah, paket makan bersama, cerita dapur dan foto suasana, ulasan pelanggan, tanya jawab, peta lokasi, jam buka, dan form reservasi dengan validasi.
- **Panel admin** (`/login` lalu `/dashboard`): beranda grafik (omzet vs periode lalu, komposisi menu, heatmap jam sibuk, target bulanan, funnel reservasi), Reservasi, Pesanan & Dapur (papan antrean), Denah Meja (gabung meja), Menu, Stok Dapur, dan Laporan. Tiap halaman punya pencarian, filter, sortir, paginasi, form di modal, konfirmasi hapus, dan notifikasi.
- Halaman masuk dengan pilihan peran (pemilik dengan email, staf dengan PIN dan keypad), pendaftaran 3 langkah, dan lupa kata sandi. Tampilan saja, tanpa backend.
- Mode **terang / gelap / ikuti sistem**, dua bahasa **Indonesia** dan **Inggris**, responsif dari HP sampai desktop.
- Format Rupiah dan tanggal Indonesia. Font dan ikon tersimpan lokal (tanpa CDN), Content Security Policy ketat.
- Foto contoh dari Pixabay (lisensi di `static/photos/CREDITS.txt`). Ganti dengan foto restoran Anda sendiri.

## Kebutuhan

- Node.js **20.19 atau lebih baru** (disarankan versi LTS terbaru) dan npm.

## Memulai

```bash
npm ci            # pasang dependency persis sesuai package-lock.json
npm run dev       # jalankan server pengembangan (alamatnya tampil di terminal, biasanya port 5173)
```

Perintah lain:

| Perintah | Kegunaan |
| --- | --- |
| `npm run build` | Membuat situs statis siap unggah di folder `build/` |
| `npm run preview` | Mencoba hasil build secara lokal |

## Struktur singkat

```
index.html                  halaman induk (CSP, skrip tema)
src/main.js                 titik awal aplikasi
src/router.js               daftar halaman (rute)
src/App.vue                 pemilih tata letak (auth / dasbor)
src/app.css                 warna, font, radius (token desain)
src/lib/i18n/id.json        teks Bahasa Indonesia
src/lib/i18n/en.json        teks Bahasa Inggris
src/lib/components/         Button, Card, Badge, Stat, Input, Select, Modal, DataTable, dll.
src/lib/charts/             grafik garis, batang, donat (SVG)
src/lib/layout/             sidebar, navbar, breadcrumb, tombol tema & bahasa
src/lib/three/scenes/       adegan 3D hero (hero.js)
src/lib/data/resto.js       data contoh restoran (menu, stok, meja, reservasi, penjualan)
src/lib/data/dummy.js       generator angka acak deterministik
src/lib/config/nav.js       menu sidebar
src/routes/Landing.vue      website pelanggan; bagian-bagiannya ada di src/routes/landing/
src/routes/auth/            masuk, daftar, lupa kata sandi
src/routes/dashboard/       beranda dan halaman manajemen
static/photos/              foto contoh dan kreditnya
static/                     file statis (favicon, skrip tema)
```

## Kustomisasi

### Warna

Semua warna ada di `src/app.css`:

- `--color-primary-50` sampai `950` dan `--color-accent-50` sampai `950` di blok `@theme`: skala warna utama dan aksen (format `oklch`).
- Blok `:root` (mode terang) dan `.dark` (mode gelap): warna latar, permukaan, garis, teks, dan warna utama yang dipakai komponen.

Komponen memakai kelas seperti `bg-surface`, `text-fg`, `text-muted`, `bg-primary`, sehingga mengganti token cukup untuk mengubah seluruh tampilan, termasuk mode gelap.

### Font

Font dipasang dari paket `@fontsource-variable/*` dan diimpor di `src/app.css`. Untuk mengganti, pasang font lain
(`npm i -E @fontsource-variable/nama-font`), ganti baris `@import`, lalu ubah `--font-sans` / `--font-display`.

### Bahasa & teks

Semua teks antarmuka ada di `src/lib/i18n/id.json` dan `en.json` (struktur kuncinya harus sama). Di komponen, teks dipanggil dengan
`t('kunci.bertitik')` (impor dari `src/lib/i18n/index.js`). Bahasa bawaan diatur oleh `DEFAULT_LOCALE` di file yang sama.

### Menu & halaman

- Tambah halaman dasbor: buat file baru `src/routes/dashboard/NamaHalaman.vue`.
- Daftarkan di `src/router.js`, contoh:
  `{ path: '/dashboard/nama-halaman', component: () => import('./routes/dashboard/NamaHalaman.vue'), meta: { layout: 'dashboard' } },`
- Tambahkan ke menu di `src/lib/config/nav.js`, lalu tambahkan teks menunya di kedua file bahasa.
- Untuk link internal gunakan `link('/dashboard/nama-halaman')` dari `src/lib/utils/paths.js` (atau `<RouterLink>`) agar tetap benar bila situs dipasang di sub-folder.

### Data

Data contoh restoran ada di `src/lib/data/resto.js` (dibuat dengan generator `src/lib/data/dummy.js`). Nama usaha ada di kunci `brand.name` pada kedua file bahasa; isi menu website ada di `landing.menu` dan `landing.paket`. Ganti dengan data dari API Anda (mis. `fetch` di `onMounted` lalu simpan ke `ref`).
Jika memanggil API di domain lain, tambahkan domain tersebut ke `connect-src` pada meta Content Security Policy di `index.html`.

### Visual 3D

Adegan 3D ada di `src/lib/three/scenes/hero.js` dan dipasang lewat komponen `ThreeCanvas.vue`. Komponen ini memuat Three.js hanya setelah halaman siap,
membatasi resolusi, berhenti saat tidak terlihat, menghormati pengaturan "kurangi animasi", dan menampilkan gambar pengganti bila perangkat tidak mendukung WebGL.

## Build & deploy

```bash
npm run build
```

Isi folder `build/` bisa diunggah ke hosting statis apa pun (Nginx, Apache, Netlify, Vercel, Cloudflare Pages, GitHub Pages, dll.).

- Situs dipasang di **sub-folder** (mis. `domain-anda.com/restoran/`)? Build dengan `BASE_PATH=/restoran npm run build`.
- Template ini adalah aplikasi satu halaman (SPA). Setiap rute di `src/router.js` juga dibuatkan `nama-halaman/index.html`, dan untuk alamat yang tidak dikenal arahkan server ke `200.html`.

Contoh Nginx:

```nginx
location / {
    try_files $uri $uri/ /200.html;
}
```

## Catatan keamanan

Template ini menyertakan Content Security Policy (meta tag di `index.html`; skrip hanya dari domain sendiri, tanpa skrip inline). Jika Anda menambahkan skrip, font, gambar, atau API dari domain lain,
tambahkan domain tersebut ke direktif yang sesuai. Jangan menyimpan kunci API rahasia di kode frontend.

## Lisensi

Lihat `LICENSE.txt`. Singkatnya: boleh dipakai untuk proyek pribadi maupun proyek klien, **tidak boleh** dijual ulang atau dibagikan ulang sebagai template.

© SumberDev
