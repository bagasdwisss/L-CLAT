# L'ÉCLAT — Dokumentasi Arsitektur & Sistem Keseluruhan

**Nama Sistem:** L'ÉCLAT — Full-Stack Luxury Skincare E-Commerce Platform  
**Versi:** 3.0 (Dynamic Full-Stack E-Commerce, Interactive 3D & RBAC Edition)  
**Repositori GitHub:** `https://github.com/bagasdwisss/L-CLAT`  
**Target Deployment:** Vercel (`https://lclat.vercel.app`)  
**Database Engine:** Neon.tech Serverless PostgreSQL + Prisma ORM (dengan *Auto-Bootstrap DDL & Seeder* idempoten)  
**Titik Asal Pengiriman (Origin HQ):** L'ÉCLAT Atelier HQ, District 8 Treasury Tower Lt. 28, SCBD Lot 28, Kebayoran Baru, Jakarta Selatan 12190 (`Lat: -6.2279, Lng: 106.8065`)

---

## 1. Ringkasan Eksekutif

**L'ÉCLAT** adalah platform e-commerce *ultra-luxury skincare* *end-to-end* bergaya **Quiet Luxury** (*Warm Ivory* `#FAF8F5`, *Obsidian* `#1A1816`, *Champagne Gold* `#C5A059`). Sistem dibangun di atas **Next.js 15 App Router** secara *full-stack* untuk menggabungkan:

1. **Katalog 100% Dinamis (72 Produk Awal / 149 SKU Varian dari 11 Rumah Mode Dunia)** yang dapat ditambah, diubah, atau dihapus secara *real-time* melalui Admin Dashboard.
2. **Interactive 3D Product Showcase (Three.js + React Three Fiber)** dengan siluet botol kontur realistis per merek, label merek & ukuran yang dirender langsung di permukaan 3D (`CanvasTexture`), **7 jenis patung tekstur 3D** berbeda, **galeri 5 foto editorial**, serta **Full INCI Composition (18–22 bahan)**.
3. **Autentikasi Terpadu & Otorisasi 2 Role (`ADMIN` & `BUYER`)** berbasis Auth.js v5 (`next-auth`) + `bcryptjs` dengan `middleware.ts` dan *Mandatory Login Gate* sebelum berbelanja.
4. **Alur Transaksi Lengkap:** Keranjang tersinkronisasi database, validasi kode promo, pemilihan 2 sampel deluxe gratis, kotak kado sutra emas, asuransi wajib $0.2\%$, simulasi pembayaran statis dengan pemotongan stok atomik (*Prisma Transaction*), **Digital Invoice PDF**, dan **Verified Purchase Review**.
5. **Live Delivery Tracking Map (Leaflet.js + CartoDB Positron):** Animasi truk bergerak mulus di sepanjang jalur *Champagne Gold* dari **District 8 SCBD Jakarta Selatan** menuju koordinat alamat pembeli.
6. **Admin Atelier Dashboard (`/admin/*`):** Analitik KPI & grafik **Recharts**, peringatan stok rendah ($\le 5$), manajemen produk/varian + *upload* gambar (`@vercel/blob`), kontrol kurir *real-time*, dan manajemen voucher.

---

## 2. Arsitektur Teknologi (*Tech Stack*)

| Lapisan | Teknologi | Peran dalam Sistem |
| :--- | :--- | :--- |
| **Framework Full-Stack** | Next.js 15.5 (App Router) + React 19 + TypeScript | *Server Components*, *API Route Handlers*, *Edge Middleware*, dan optimasi Vercel. |
| **Database & ORM** | Neon.tech PostgreSQL + Prisma ORM v6 (`@neondatabase/serverless`) | Penyimpanan relasional 12 tabel dengan *connection pooling* dan transaksi atomik. |
| **Autentikasi & RBAC** | Auth.js v5 (`next-auth@5.0.0-beta.25`) + `bcryptjs` | Sesi JWT aman, *Unified Credentials Login*, dan proteksi rute per role. |
| **3D Studio Engine** | Three.js + `@react-three/fiber` + `@react-three/drei` | Render botol 3D $360^\circ$ prosedural (`LatheGeometry`), label `CanvasTexture`, dan 7 patung tekstur 3D. |
| **Peta & Animasi Rute** | Leaflet.js + `react-leaflet` + CartoDB Positron | Peta pengiriman interaktif dengan marker truk bergerak dan *polyline* melengkung. |
| **Visualisasi Analitik** | Recharts | Grafik tren pendapatan harian (*AreaChart*) dan distribusi produk per kategori (*BarChart*). |
| **Styling & Motion** | Tailwind CSS v4 + Framer Motion + Lucide Icons | *Design tokens* Quiet Luxury, responsif *mobile-first*, dan animasi halus. |
| **Media Storage** | `@vercel/blob` (dengan *fallback* Data-URL) | *Upload* gambar produk kustom langsung dari form Admin Dashboard. |
| **Identitas Visual** | Adapted E-Commerce SVG Brand Pack (`public/brand/`) | 22 aset SVG resmi (`logos`, `storefront`, `tracking`, `admin`, `favicon`). |

---

## 3. Arsitektur Alur Sistem

```mermaid
flowchart TD
    Guest[Pengunjung / Guest] -->|Bebas Jelajah| Storefront[Homepage, Katalog 72+ Produk, Detail 3D & INCI, Verify SKU]
    Guest -->|Klik Tambah Tas / Beli / Wishlist| Gate{Mandatory Login Gate}
    Gate -->|Belum Login| Login["/login (Unified Auth.js v5)"]
    Login -->|Email @leclat.co.id & Role ADMIN| AdminDash["/admin/dashboard (RBAC ADMIN)"]
    Login -->|Email Umum & Role BUYER| BuyerFlow[Akses Belanja Penuh]

    BuyerFlow --> Cart["/cart (Stok Live, Voucher, 2 Sampel, Gift Note)"]
    Cart --> Checkout["/checkout (Alamat GPS, Kurir, Asuransi 0.2%, Payment Statis)"]
    Checkout -->|Simulasikan Pembayaran Berhasil| AtomicTx["Prisma Atomic Transaction: PAID + Kurangi Stok + Kosongkan Cart + Log SCBD"]
    AtomicTx --> Track["/orders/[orderNumber]/track (Peta Leaflet + Animasi Truk SCBD)"]
    Track -->|Status DELIVERED| Invoice["/orders/[orderNumber] (Digital Invoice PDF + Verified Review)"]

    AdminDash --> AdminProd["/admin/products (CRUD Produk, Varian, Upload Blob)"]
    AdminDash --> AdminOrd["/admin/orders (Update Log Kurir -> Gerakkan Truk di Peta)"]
    AdminDash --> AdminVch["/admin/vouchers (CRUD Kode Promo)"]
```

---

## 4. Desain Sistem & Brand Identity (`public/brand/`)

### 4.1. Palet Warna (*Quiet Luxury Tokens*)
* **Warm Ivory (`#FAF8F5`)** & **Warm Sand (`#F4F0EA`)**: Latar utama yang tenang dan editorial.
* **Pure Surface (`#FFFFFF`)** & **Luxury Border (`#E6E0D6`)**: Kartu produk, formulir, dan panel analitik.
* **Obsidian (`#1A1816`)**: Tipografi utama, tombol CTA, sidebar Admin, dan badge eksklusif.
* **Champagne Gold (`#C5A059`)**: Aksen mewah, garis bawah navigasi aktif, *polyline* rute kurir, dan *highlight* monogram.
* **Status Semantik:** Emerald (`#265C3E` / `#ECF4EF`) untuk BPOM & lunas, Amber (`#A35C14` / `#FDF4E7`) untuk *low stock* & *pending*, Crimson (`#8E2323` / `#FCECEC`) untuk peringatan Retinol / *forbidden*.

### 4.2. Tipografi & Aset Brand Pack
* **Display Serif:** `Cormorant Garamond` (judul editorial, nama merek, logo).
* **UI & Numerik:** `Plus Jakarta Sans` (harga multi-mata uang, SKU, tabel admin, daftar INCI).
* **Aset SVG Terpasang (`public/brand/`):**
  * `logos/`: `logo-leclat-horizontal.svg` (Navbar tengah simetris), `logo-leclat-dark.svg` (Login/Register/Invoice), `logo-leclat-light.svg` (Hero & Footer Obsidian), `logo-leclat-admin.svg` (Sidebar Admin dengan badge `ADMIN`), `favicon.svg`.
  * `icons/storefront/`: `authentic-shield`, `checkout-card`, `gift-sample`, `luxury-bag`, `search`, `serum-drop`, `user`, `voucher`, `wishlist`.
  * `icons/tracking/`: `delivery-truck` (marker truk peta), `scbd-atelier` (pin origin SCBD), `destination-pin` (pin penerima), `package-box`.
  * `icons/admin/`: `analytics`, `inventory`, `low-stock`, `orders`.

---

## 5. Skema Database Relasional (Neon.tech PostgreSQL + Prisma ORM)

Didefinisikan pada `prisma/schema.prisma` (12 tabel relasional) dan didukung *auto-bootstrap DDL + Seeder* otomatis pada `src/lib/db-service.ts` saat `DATABASE_URL` Neon.tech pertama kali terhubung:

```mermaid
erDiagram
    users ||--o{ addresses : owns
    users ||--o{ cart_items : has
    users ||--o{ wishlists : saves
    users ||--o{ orders : places
    users ||--o{ reviews : writes
    brands ||--o{ products : produces
    products ||--o{ product_variants : has
    products ||--o{ wishlists : saved_in
    products ||--o{ reviews : receives
    product_variants ||--o{ cart_items : added_to
    product_variants ||--o{ order_items : ordered_as
    orders ||--o{ order_items : contains
    orders ||--o{ order_tracking_logs : records
    orders ||--o{ reviews : verifies
```

| Tabel | Kolom Utama | Fungsi |
| :--- | :--- | :--- |
| `users` | `id`, `name`, `email` (unique), `password_hash`, `role` (`ADMIN`/`BUYER`), `phone` | Akun pengguna & otorisasi RBAC. |
| `addresses` | `id`, `user_id`, `label`, `recipient_name`, `full_address`, `city`, `postal_code`, `latitude`, `longitude`, `is_default` | Buku alamat pembeli beserta koordinat GPS untuk peta kurir. |
| `brands` | `id`, `name`, `slug`, `country`, `description`, `logo_url` | 11 rumah kecantikan mewah dunia. |
| `products` | `id`, `brand_id`, `name`, `slug`, `category`, `description`, `hero_ingredient`, `how_to_use`, `bpom_number`, `rating_avg`, `review_count`, `is_featured`, `is_active`, `images_json` | Katalog dinamis 72+ produk resmi BPOM. |
| `product_variants` | `id`, `product_id`, `size_label`, `sku` (unique), `price_idr`, `stock`, `weight_gram` | 149+ SKU varian ukuran, harga, dan stok *real-time*. |
| `cart_items` | `id`, `user_id`, `variant_id`, `quantity` | Keranjang belanja persisten per pengguna. |
| `wishlists` | `id`, `user_id`, `product_id` | Daftar simpan favorit per pengguna. |
| `vouchers` | `id`, `code` (unique), `discount_type`, `discount_value`, `min_purchase`, `max_discount`, `is_active`, `expires_at` | Kode promo dinamis (`LECLAT10`, `WELCOME500K`, `SCBDVIP`). |
| `orders` | `id`, `order_number`, `user_id`, `address_snapshot_json`, `courier_name`, `subtotal`, `shipping_cost`, `insurance_cost`, `discount_amount`, `total_amount`, `payment_method`, `payment_status`, `order_status`, `gift_note`, `selected_samples_json`, `tracking_number` | Data transaksi lengkap pesanan. |
| `order_items` | `id`, `order_id`, `variant_id`, `product_name`, `size_label`, `price_at_purchase`, `quantity` | Snapshot produk yang dibeli pada pesanan. |
| `order_tracking_logs` | `id`, `order_id`, `status_code`, `title`, `message`, `location_name`, `latitude`, `longitude`, `timestamp` | Riwayat kronologis & koordinat pergerakan kurir. |
| `reviews` | `id`, `user_id`, `product_id`, `order_id`, `rating`, `comment`, `is_verified_purchase` | Ulasan terverifikasi pasca-pesanan berstatus `DELIVERED`. |

---

## 6. Sistem Autentikasi & RBAC (`middleware.ts` + Auth.js v5)

* **Role `ADMIN` (`@leclat.co.id`):**
  * Akun *seed* default: `director@leclat.co.id` / `AdminLeclat2026!`.
  * Pendaftaran publik pada `/register` memblokir domain `@leclat.co.id`.
  * Login otomatis diarahkan ke `/admin/dashboard`.
* **Role `BUYER`:**
  * Akun *seed* demo: `buyer@example.com` / `BuyerLeclat2026!`.
  * Dilarang mengakses `/admin/*` (otomatis *redirect* ke `/?forbidden=admin`).
* **Mandatory Login Gate:**
  * Proteksi server di `src/middleware.ts` untuk `/cart`, `/checkout`, `/orders/*`, `/account/*`, dan `/admin/*`.
  * Proteksi aksi tombol *client* (*Tambah ke Keranjang*, *Beli Sekarang*, *Simpan ke Wishlist*) membawa `?callbackUrl=...` agar pengguna langsung kembali ke produk setelah login.

---

## 7. Fitur Unggulan Produk: 3D Realistis, 7 Tekstur, Galeri 5 Foto & Full INCI

### 7.1. Botol 3D 360° Realistis Bermerek (`src/components/three/LuxuryProduct3D.tsx`)
* **Kontur Asli per Merek (`LatheGeometry` & *Double-Wall Glass*):**
  * *Chanel Sublimage* (kubus kaca tebal + wadah emas melayang + tutup *piano-lacquer*), *Sulwhasoo* (kurva *Joseon Moon-Jar*), *Guerlain* (*pebble jar* + kubah emas), *Clé de Peau Beauté* (prisma berlian 10-faset), *Dior Prestige* & *La Prairie* (kaca transparan berisi 38 mikro-mutiara emas/kaviar tersuspensi), *Augustinus Bader* (kolom aluminium kobalt + tutup tembaga), *SK-II* (botol kristal buram + isi cairan internal), *La Mer* (jar porselen meruncing & botol pipet zamrud), *Helena Rubinstein* (*Matte Black Bandage*).
* **Label Merek & Ukuran Real-Time (`CanvasTexture` 1024×512):** Nama merek, nama produk, negara asal, dan ukuran varian yang sedang dipilih tampil langsung di badan botol 3D, dilengkapi **monogram tutup botol** di bagian atas.

### 7.2. 7 Jenis Patung Tekstur 3D Sensoris (`src/lib/ingredient-profiles.ts`)
1. `rich-balm`: Puncak pita krim tebal (`TubeGeometry`) di atas piring *obsidian slate*.
2. `micro-pearl-serum`: Kubah gel bening berisi 32 butir mikro-mutiara berkilau.
3. `watery-essence`: Kolam cairan kristal dengan riak air konsentris & tetesan embun.
4. `golden-oil`: Genangan minyak botani emas cair ber-refraksi tinggi.
5. `velvet-mask`: Kubah *soufflé mousse* lembut (seperti *Sisley Black Rose*).
6. `eye-cryo-gel`: Mutiara gel mata + tongkat aplikator logam dingin (*cryo-wand*) 3D.
7. `silk-foam`: Gugusan 42 gelembung busa mutiara ber-iridesensi (*cleanser*).

### 7.3. Galeri 5 Foto Editorial & Full INCI (`src/lib/bottle-artwork.ts`)
* **5 Slide per Produk:** (1) Tampak Utama Botol Studio / Foto Upload Admin, (2) Makro Tekstur Spesifik, (3) Blueprint Bahan Aktif & pH, (4) Panduan Pijat Kontur Wajah, (5) Kotak Hadiah Sutra & Sertifikat BPOM.
* **Full INCI Dossier:** Menampilkan 4 bahan aktif kunci (peran klinis, asal lab/botani, manfaat), rentang pH, tingkat *comedogenic* (1–4), status *fragrance*, peringatan keamanan ibu hamil/menyusui (khusus formula Retinol), jenis kulit cocok, daftar *Formulated Without*, dan **18–22 bahan INCI lengkap** dengan tombol *Salin INCI*.

---

## 8. Peta Rute Halaman & API Endpoints

### 8.1. Halaman Aplikasi (`src/app/`)
| Rute | Akses | Deskripsi |
| :--- | :--- | :--- |
| `/` | Publik | Homepage Editorial dinamis (jumlah brand/produk/SKU *live*, 11 Maison, Featured, 7 Kategori, Voucher, Recently Viewed). |
| `/catalog` | Publik | Katalog 72+ produk dengan pencarian *real-time*, filter 11 brand, 7 kategori, rentang harga, stok, sortir & *pagination*. |
| `/product/[slug]` | Publik | Detail Produk: Botol 3D 360°, Tekstur 3D, Galeri 5 Foto, Varian Dinamis, Full INCI, Ulasan, *Complete Your Ritual*. |
| `/verify` | Publik | Verifikasi Keaslian SKU, Nomor BPOM NA & Batch langsung ke database aktif. |
| `/login` & `/register` | Publik | Unified Login (`ADMIN` / `BUYER` + tombol demo 1-klik) dan Registrasi Buyer. |
| `/cart` | Login | Tas Belanja DB, kontrol kuantitas sesuai stok, validasi voucher dinamis, pilih 2 sampel gratis, kotak hadiah & *gift note*. |
| `/checkout` | Login | Pilih/tambah alamat GPS, pilih kurir SCBD/Nasional, asuransi wajib $0.2\%$, pembayaran statis + simulasi bayar atomik. |
| `/orders` & `/account/orders` | Login | Riwayat pesanan pembeli dengan filter status. |
| `/orders/[orderNumber]` | Login | Detail pesanan, **Digital Invoice PDF** (`window.print()`), dan form **Verified Purchase Review**. |
| `/orders/[orderNumber]/track` | Login | **Live Delivery Tracking Map (Leaflet.js)** dengan animasi truk bergerak SCBD → tujuan + simulasi tahap pengiriman. |
| `/account/profile` & `/account/wishlist` | Login | Profil pengguna, buku alamat GPS, dan daftar Wishlist tersimpan. |
| `/admin/dashboard` | `ADMIN` | KPI Cards, grafik Recharts, Top 5 Produk Terlaris, *Low Stock Alert* ($\le 5$), dan status koneksi Neon PostgreSQL. |
| `/admin/products` | `ADMIN` | CRUD 72+ produk, multi-varian SKU, stok, dan *upload* gambar ke Vercel Blob. |
| `/admin/orders` | `ADMIN` | Tabel pesanan masuk & kontrol *update* status kurir + pesan log kustom (menggerakkan truk pembeli). |
| `/admin/vouchers` | `ADMIN` | CRUD kode promo diskon persentase/nominal dan *toggle* aktif. |

### 8.2. REST API Route Handlers (`src/app/api/`)
* `GET/POST /api/auth/[...nextauth]` & `POST /api/auth/register` — Autentikasi Auth.js v5 & registrasi Buyer.
* `GET/POST /api/products` & `DELETE /api/products/[id]` — Query katalog dinamis & CRUD produk Admin.
* `GET/POST /api/cart` — Baca & mutasi keranjang dengan validasi stok *real-time*.
* `GET/POST /api/wishlist` — Daftar & *toggle* Wishlist.
* `GET/POST /api/addresses` — Buku alamat dengan koordinat GPS.
* `GET/POST/DELETE /api/vouchers` & `POST /api/vouchers/validate` — CRUD voucher Admin & validasi diskon.
* `GET/POST /api/orders` — Daftar pesanan & pembuatan pesanan Checkout.
* `POST /api/orders/[orderNumber]/pay` — Simulasi pembayaran berhasil (transaksi atomik potong stok + kosongkan keranjang + log `PACKING` SCBD).
* `GET/POST /api/orders/[orderNumber]/track` — Telemetri pelacakan & pembaruan tahap pengiriman/koordinat truk.
* `POST /api/reviews` — Pengiriman ulasan *Verified Purchase* & kalkulasi ulang rating produk.
* `GET /api/verify` — Verifikasi keaslian SKU / BPOM langsung dari database.
* `GET /api/db-status` — Status koneksi database (`neon-postgresql` vs *runtime store*) & jumlah entitas aktif.
* `POST /api/upload` — *Upload* gambar produk Admin ke Vercel Blob (`BLOB_READ_WRITE_TOKEN`) atau *fallback* Data-URL.

---

## 9. Katalog Awal 11 Brand (72 Produk / 149 SKU)

| No | Rumah Mode / Skincare | Asal | Jumlah Produk |
| :---: | :--- | :--- | :---: |
| 1 | La Mer | United States | 8 |
| 2 | La Prairie | Switzerland | 8 |
| 3 | Clé de Peau Beauté | Japan | 7 |
| 4 | Dior Prestige | France | 7 |
| 5 | Chanel Sublimage | France | 7 |
| 6 | Sulwhasoo | South Korea | 7 |
| 7 | SK-II | Japan | 6 |
| 8 | Sisley Paris | France | 6 |
| 9 | Guerlain Orchidée Impériale | France | 5 |
| 10 | Augustinus Bader | Germany | 5 |
| 11 | Valmont & Helena Rubinstein | Switzerland & France | 6 |
| | **Total Seed Awal** | **11 Maisons** | **72 Produk (149 SKU)** |

---

## 10. Panduan Menjalankan Lokal, Neon.tech & Deployment Vercel

### 10.1. Variabel Lingkungan (`.env`)
```env
DATABASE_URL="postgresql://neondb_owner:password@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
AUTH_SECRET="ganti-dengan-random-secret-minimal-32-karakter"
AUTH_TRUST_HOST="true"
# Opsional untuk upload foto admin ke Vercel Blob:
# BLOB_READ_WRITE_TOKEN=""
```

### 10.2. Menjalankan di Lokal
```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

### 10.3. Menghubungkan Neon.tech & Hosting di Vercel
1. Hubungkan repositori GitHub `bagasdwisss/L-CLAT` ke proyek **Vercel**.
2. Di dashboard proyek Vercel, buka tab **Storage → Create Database → Neon (Serverless Postgres) → Connect to Project** (otomatis menyuntikkan `DATABASE_URL`), lalu tambahkan `AUTH_SECRET` di **Settings → Environment Variables**.
3. Lakukan **Redeploy**. Pada permintaan pertama, *auto-bootstrapper* di `src/lib/db-service.ts` otomatis membuat seluruh 12 tabel PostgreSQL dan mengisi 72 produk, 149 SKU, akun Admin/Buyer, voucher, serta pesanan demo.
4. Verifikasi status *live* database melalui endpoint `/api/db-status` (akan menampilkan `"databaseMode": "neon-postgresql"`).
