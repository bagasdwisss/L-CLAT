import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BrandIcon, BrandLogo } from '@/components/ui/BrandAssets';
import { ProductCard } from '@/components/storefront/ProductCard';
import { RecentlyViewedRail } from '@/components/storefront/RecentlyViewedRail';
import { getFeaturedProducts, listBrands, listVouchers } from '@/lib/db-service';
import { SCBD_ATELIER_HQ } from '@/data/seed-data';

export const dynamic = 'force-dynamic';

const CATEGORIES = [
  { name: 'Cream', desc: 'Krim Sculpting & Pemulih Barrier' },
  { name: 'Serum', desc: 'Konsentrat Seluler Intensif' },
  { name: 'Essence', desc: 'Bio-Fermentasi Kejernihan Kulit' },
  { name: 'Eye Care', desc: 'Arsitektur Kontur Orbital Mata' },
  { name: 'Lotion', desc: 'Emulsi & Toner Hidrasi Berlapis' },
  { name: 'Mask', desc: 'Ritual Peremajaan Malam & Instan' },
  { name: 'Cleanser', desc: 'Pemurnian Botani Lembut' },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ forbidden?: string }>;
}) {
  const sp = await searchParams;
  const [featured, brands, vouchers] = await Promise.all([
    getFeaturedProducts(8),
    listBrands(),
    listVouchers(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* RBAC Forbidden Alert if a BUYER tried accessing /admin/* */}
      {sp.forbidden === 'admin' && (
        <div
          role="alert"
          className="mb-6 rounded-2xl bg-[#FCECEC] px-5 py-3.5 text-xs font-semibold text-[#8E2323] border border-[#8E2323]/30"
        >
          Akses Ditolak (403 Forbidden): Halaman `/admin/*` hanya dapat diakses oleh Pengelola Atelier resmi dengan akun domain `@leclat.co.id` (Role: ADMIN).
        </div>
      )}

      {/* Editorial Quiet Luxury Hero */}
      <section className="relative overflow-hidden rounded-[32px] bg-[#1A1816] px-6 py-12 sm:px-12 sm:py-16 text-[#FAF8F5] shadow-[0_22px_54px_rgba(26,24,22,0.16)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_30%,rgba(197,160,89,0.22)_0%,rgba(26,24,22,0)_62%)]"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A059] border border-[#C5A059]/35">
              <BrandIcon name="tracking/scbd-atelier" size={14} className="invert" />
              <span>Atelier Flagship • District 8 SCBD, Jakarta Selatan</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl font-medium leading-[1.08] tracking-tight text-[#FAF8F5]">
              The Art of Cellular Haute Skincare.
            </h1>

            <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-[#FAF8F5]/80">
              Jelajahi lebih dari <strong>72 kreasi skincare ultra-luxury</strong> (148+ SKU varian) dari 11 rumah kecantikan legendaris dunia. Tersimpan di ruang berpendingin 18°C, teregistrasi resmi BPOM, dan diantar langsung dari SCBD Jakarta Selatan dengan pelacakan peta kurir secara *real-time*.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#C5A059] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#1A1816] transition hover:bg-[#D5B26E]"
              >
                <span>Jelajahi 72+ Koleksi</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/verify"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 text-xs font-semibold text-[#FAF8F5] border border-white/20 transition hover:bg-white/20"
              >
                <BrandIcon name="storefront/authentic-shield" size={16} className="invert" />
                <span>Cek Keaslian Batch</span>
              </Link>
            </div>
          </div>

          {/* Right Couture Emblem Card */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-[26px] bg-white/5 p-7 border border-[#C5A059]/30 backdrop-blur-sm">
            <BrandLogo variant="light" className="h-28 w-auto" />
            <div className="mt-6 grid grid-cols-3 gap-3 w-full text-center border-t border-white/10 pt-5">
              <div>
                <p className="font-serif text-2xl font-semibold text-[#C5A059]">11</p>
                <p className="text-[10px] uppercase tracking-wider text-[#FAF8F5]/70">Luxury Maisons</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#C5A059]">72+</p>
                <p className="text-[10px] uppercase tracking-wider text-[#FAF8F5]/70">Produk Resmi</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#C5A059]">148+</p>
                <p className="text-[10px] uppercase tracking-wider text-[#FAF8F5]/70">Varian SKU</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Luxury Pillars with Brand Pack Icons */}
      <section className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {[
          {
            icon: 'storefront/authentic-shield' as const,
            title: '100% Resmi BPOM',
            desc: 'Terverifikasi nomor NA BPOM & kode batch pabrik.',
          },
          {
            icon: 'tracking/delivery-truck' as const,
            title: 'Live Map Tracking SCBD',
            desc: `Pantau pergerakan truk dari ${SCBD_ATELIER_HQ.shortName}.`,
          },
          {
            icon: 'storefront/gift-sample' as const,
            title: '2 Sampel Deluxe Gratis',
            desc: 'Bebas pilih 2 miniatur mewah & kotak pita emas.',
          },
          {
            icon: 'storefront/voucher' as const,
            title: 'Privilege Atelier Voucher',
            desc: 'Gunakan kode LECLAT10 atau WELCOME500K di keranjang.',
          },
        ].map((p) => (
          <div
            key={p.title}
            className="flex items-start gap-3.5 rounded-[22px] bg-white p-4 border border-[#E6E0D6]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FAF8F5] border border-[#E6E0D6]">
              <BrandIcon name={p.icon} size={20} />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-[#1A1816]">{p.title}</h2>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#6E675F]">{p.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* 11 Luxury Maisons Directory */}
      <section className="mt-14">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
              11 Rumah Kecantikan Dunia
            </p>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
              Kurasi Resmi Maison
            </h2>
          </div>
          <Link
            href="/catalog"
            className="text-xs font-bold text-[#1A1816] underline decoration-[#C5A059] underline-offset-4"
          >
            Lihat Semua →
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/catalog?brand=${b.slug}`}
              className="group shrink-0 w-56 rounded-[22px] bg-white p-4 border border-[#E6E0D6] transition hover:border-[#C5A059] hover:bg-[#1A1816] hover:text-[#FAF8F5]"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C5A059]">
                {b.country} • {b.productCount} Koleksi
              </p>
              <h3 className="mt-1 font-serif text-xl font-semibold">{b.name}</h3>
              <p className="mt-1 line-clamp-2 text-[11px] text-[#6E675F] group-hover:text-[#FAF8F5]/75">
                {b.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Luxury Creations */}
      <section className="mt-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
              Ikon Pilihan Direktur Atelier
            </p>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
              Featured Haute Creations
            </h2>
          </div>
          <Link
            href="/catalog"
            className="rounded-full bg-[#1A1816] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#2C2824]"
          >
            Buka Katalog Lengkap
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7 Skincare Ritual Categories */}
      <section className="mt-14">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Eksplorasi Berdasarkan Tekstur
        </p>
        <h2 className="mt-1 mb-5 font-serif text-3xl font-semibold text-[#1A1816]">
          7 Kategori Ritual Skincare
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/catalog?category=${encodeURIComponent(cat.name)}`}
              className="group rounded-[20px] bg-white p-4 border border-[#E6E0D6] transition hover:border-[#C5A059]"
            >
              <BrandIcon name="storefront/serum-drop" size={18} />
              <p className="mt-2.5 font-serif text-xl font-semibold text-[#1A1816] group-hover:text-[#C5A059]">
                {cat.name}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6E675F]">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Active Vouchers Banner */}
      {vouchers.filter((v) => v.isActive).length > 0 && (
        <section className="mt-14 rounded-[28px] bg-white p-6 sm:p-8 border border-[#E6E0D6]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F1E3]">
                <BrandIcon name="storefront/voucher" size={22} />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                  Privilege Vouchers Atelier Aktif
                </h2>
                <p className="text-xs text-[#6E675F]">
                  Salin kode promo berikut dan masukkan pada halaman Tas Belanja (`/cart`).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {vouchers
                .filter((v) => v.isActive)
                .slice(0, 3)
                .map((v) => (
                  <div
                    key={v.id}
                    className="rounded-2xl bg-[#FAF8F5] px-4 py-2.5 border border-dashed border-[#C5A059]"
                  >
                    <p className="text-xs font-bold tracking-wider text-[#1A1816]">{v.code}</p>
                    <p className="text-[10px] text-[#6E675F]">
                      {v.discountType === 'PERCENTAGE'
                        ? `Diskon ${v.discountValue}%`
                        : `Potongan Rp ${v.discountValue.toLocaleString('id-ID')}`}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      <RecentlyViewedRail />
    </div>
  );
}
