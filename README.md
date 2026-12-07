# L'ÉCLAT — Full-Stack Luxury Skincare E-Commerce Platform (v3.0)

Platform e-commerce *ultra-luxury skincare* *production-grade* berbasis **Next.js 15 (App Router)**, **Neon.tech Serverless PostgreSQL + Prisma ORM**, **Auth.js v5 (2-Role RBAC)**, **Leaflet.js Live Truck Delivery Map**, dan **Recharts Admin Analytics**.

## Fitur Unggulan

- **Identitas Visual Resmi (`public/brand/`):** Menggunakan seluruh aset dari *L'ÉCLAT Adapted E-Commerce SVG Brand & UI Pack* (`logos`, `storefront`, `tracking`, `admin`, dan `favicon`).
- **72+ Produk Mewah / 148+ SKU Dinamis:** Mencakup 11 rumah kecantikan legendaris (*La Mer, La Prairie, Clé de Peau Beauté, Dior Prestige, Chanel Sublimage, Sulwhasoo, SK-II, Sisley Paris, Guerlain Orchidée Impériale, Augustinus Bader, Valmont & Helena Rubinstein*) lengkap dengan nomor registrasi **BPOM NA** dan varian multi-ukuran.
- **Unified Login & RBAC 2 Role (`middleware.ts`):**
  - **Role `ADMIN` (`@leclat.co.id`):** `director@leclat.co.id` / `AdminLeclat2026!` → diarahkan otomatis ke `/admin/dashboard`.
  - **Role `BUYER`:** `buyer@example.com` / `BuyerLeclat2026!` → dilengkapi *Mandatory Login Gate* sebelum menambahkan ke keranjang/wishlist.
- **Checkout & Simulasi Pembayaran Atomik:** Validasi kode promo (`LECLAT10`, `WELCOME500K`, `SCBDVIP`), pemilihan 2 sampel gratis, kotak kado sutra emas, asuransi wajib $0.2\%$, dan transaksi pemotongan stok atomik.
- **Live Delivery Tracking Map (`/orders/[orderNumber]/track`):** Peta interaktif CartoDB Positron dengan garis *Champagne Gold* (`#C5A059`) dan animasi truk bergerak dari **L'ÉCLAT Atelier HQ, District 8 SCBD, Jakarta Selatan (`-6.2279, 106.8065`)** menuju alamat pembeli.
- **Admin Dashboard (`/admin/*`):** Analitik KPI & grafik Recharts, *Low Stock Alert* ($\le 5$), CRUD Produk/Varian + Upload Gambar (Vercel Blob), kontrol posisi kurir *real-time*, dan CRUD Voucher.

## Menghubungkan Database Neon.tech & Deploy ke Vercel

1. Salin `.env.example` menjadi `.env` dan tempelkan *connection string* PostgreSQL dari **Neon.tech** pada `DATABASE_URL` serta `AUTH_SECRET`.
2. Jalankan migrasi skema dan *seeder* 72 produk:
   ```bash
   npm install
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
3. Pada **Vercel**, tambahkan integrasi **Neon Postgres** dari Vercel Marketplace (atau masukkan `DATABASE_URL` dan `AUTH_SECRET` di *Environment Variables*); sistem juga dilengkapi *auto-bootstrapper* idempoten apabila database Neon baru pertama kali terhubung.
