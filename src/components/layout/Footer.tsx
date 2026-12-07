'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandIcon, BrandLogo } from '@/components/ui/BrandAssets';
import { SCBD_ATELIER_HQ } from '@/data/seed-data';

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="border-t border-[#E6E0D6] bg-[#1A1816] text-[#FAF8F5] no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo variant="light" className="h-20 w-auto" />
            <p className="max-w-md text-xs leading-relaxed text-[#FAF8F5]/75">
              Destinasi e-commerce ultra-luxury skincare dengan jaminan 100% registrasi resmi BPOM, penyimpanan berpendingin 18°C, dan pengiriman White-Glove langsung dari butik utama kami di SCBD Jakarta Selatan.
            </p>
            <div className="flex items-start gap-2.5 text-xs text-[#C5A059]">
              <BrandIcon
                name="tracking/scbd-atelier"
                size={18}
                className="invert opacity-90 mt-0.5"
              />
              <span>{SCBD_ATELIER_HQ.name}</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3 text-xs">
            <p className="font-bold uppercase tracking-[0.18em] text-[#C5A059]">
              Eksplorasi Maison
            </p>
            <ul className="space-y-2 text-[#FAF8F5]/80">
              <li>
                <Link href="/catalog" className="hover:text-[#C5A059]">
                  Seluruh Katalog (72+ Produk)
                </Link>
              </li>
              <li>
                <Link href="/catalog?brand=la-mer" className="hover:text-[#C5A059]">
                  La Mer &amp; La Prairie
                </Link>
              </li>
              <li>
                <Link href="/catalog?brand=dior-prestige" className="hover:text-[#C5A059]">
                  Dior Prestige &amp; Chanel Sublimage
                </Link>
              </li>
              <li>
                <Link href="/catalog?brand=augustinus-bader" className="hover:text-[#C5A059]">
                  Augustinus Bader &amp; Guerlain
                </Link>
              </li>
              <li>
                <Link href="/verify" className="hover:text-[#C5A059]">
                  Batch Code Authenticity Verifier
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3 text-xs">
            <p className="font-bold uppercase tracking-[0.18em] text-[#C5A059]">
              Layanan Pelanggan &amp; Akses
            </p>
            <ul className="space-y-2 text-[#FAF8F5]/80">
              <li>
                <Link href="/orders" className="hover:text-[#C5A059]">
                  Lacak Pengiriman Live Map SCBD
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#C5A059]">
                  Tas Belanja &amp; Voucher Promo
                </Link>
              </li>
              <li>
                <Link href="/account/profile" className="hover:text-[#C5A059]">
                  Buku Alamat &amp; Profil
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#C5A059]">
                  Portal Masuk (Buyer &amp; Atelier Admin @leclat.co.id)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#FAF8F5]/60">
          <p>© {new Date().getFullYear()} L&apos;ÉCLAT Atelier Indonesia (leclat.co.id). Hak Cipta Dilindungi.</p>
          <p>Powered by Next.js 15 • Neon.tech Serverless PostgreSQL • Prisma ORM</p>
        </div>
      </div>
    </footer>
  );
}
