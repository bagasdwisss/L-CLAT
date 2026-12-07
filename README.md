# L'ÉCLAT — Luxury Skincare E-Commerce & AI Face Contour Analyzer

Platform e-commerce *luxury skincare* bergaya **Organic Minimalist Luxury ("Quiet Luxury")** yang memadukan pemindaian kontur wajah **AI MediaPipe 468-titik** secara *client-side* (100% privasi *zero-retention*), showcase botol **3D interaktif Three.js / React Three Fiber**, serta transparansi penuh **Matriks Efek Baik & Efek Buruk**.

## Fitur Utama

1. **AI Face Contour & Skin Analyzer (`/scanner`)**
   - Pemetaan 468+ titik *landmark* wajah berwarna *Champagne Gold* (`#C59B43`) menggunakan **MediaPipe Face Landmarker** di memori perangkat + mode **Simulasi Studio 468-Titik** interaktif jika kamera tidak tersedia.
   - Analisis metrik simetri garis rahang, elastisitas pipi, hidrasi, kesehatan *skin barrier*, sensitivitas/kemerahan, dan minyak *T-zone*.
2. **Luxury Catalog & Discovery (`/`)**
   - Tab navigasi bergaris bawah emas: `Semua Produk`, `Rekomendasi AI`, dan `Rutinitas AM/PM`.
   - Kategori kontur visual melingkar (`Lifting`, `Barrier`, `Brightening`, `Anti-Aging`, `Calming`) dan filter *pill* 7 rumah kecantikan mewah (`La Mer`, `La Prairie`, `Clé de Peau Beauté`, `Dior Prestige`, `Chanel Sublimage`, `Sulwhasoo`, `SK-II`).
   - Tata letak *Staggered Masonry Grid* 2 kolom di *mobile* dan 4 kolom di *desktop*.
3. **3D Product Detail & Risk/Benefit Matrix (`/product/[slug]`)**
   - Kanvas 3D prosedural interaktif $360^\circ$ (`Mode 3D 360°`, `Tekstur Krim/Serum`, dan diagram vektor `Cara Pijat Kontur`).
   - Tab transparansi klinis: **Efek Baik (Clinical Benefits)**, **Efek Buruk & Peringatan** (risiko *comedogenic*, sorotan *fragrance* otomatis saat kulit terdeteksi sensitif, potensi *purging/fermentasi*, dan keamanan ibu hamil), serta **Bahan & Konflik**.
4. **Value-Added Luxury Suite**
   - **Ingredient Conflict Checker**: Peringatan otomatis di keranjang belanja apabila terdapat bahan aktif yang bentrok (misal *Pure Retinol* × *AHA*).
   - **Personalized AM/PM Routine Builder**: Urutan pemakaian pagi & malam bebas konflik lengkap dengan takaran dan teknik pijat kontur.
   - **Skin Progress Tracker**: Perbandingan linimasa 30-hari yang tersimpan lokal di perangkat.
   - **AI Luxury Beauty Concierge** (`/api/concierge`) & **Batch Code Authenticity Verifier**.
   - Pengalaman dwibahasa penuh (**Indonesia `ID` & English `EN`**).

## Menjalankan Proyek

```bash
npm install
npm run dev
```

Siap di-deploy langsung ke **Vercel** (`npm run build`).
