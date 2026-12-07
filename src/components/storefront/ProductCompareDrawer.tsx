'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scale, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import { getIngredientDossier } from '@/lib/ingredient-profiles';

function computePricePerMl(priceIdr: number, sizeLabel?: string): string {
  if (!sizeLabel) return '-';
  const match = sizeLabel.match(/(\d+(?:\.\d+)?)\s*(ml|g)/i);
  if (!match) return '-';
  const qty = parseFloat(match[1]);
  if (!qty || qty <= 0) return '-';
  return `Rp ${Math.round(priceIdr / qty).toLocaleString('id-ID')} / ${match[2].toLowerCase()}`;
}

export function ProductCompareDrawer() {
  const pathname = usePathname();
  const {
    compareProducts,
    toggleCompareProduct,
    clearCompareProducts,
    isCompareOpen,
    setIsCompareOpen,
    formatPrice,
  } = useEcommerce();

  if (pathname.startsWith('/admin') || compareProducts.length === 0) return null;

  return (
    <>
      {/* Floating Compare Pill at Bottom Left */}
      {!isCompareOpen && (
        <div className="fixed bottom-6 left-6 z-40 flex items-center gap-2 rounded-full bg-[#1A1816] px-4 py-2.5 text-xs font-semibold text-[#FAF8F5] shadow-2xl border border-[#C5A059]/60 no-print">
          <Scale className="h-4 w-4 text-[#C5A059]" />
          <span>Bandingkan ({compareProducts.length}/3)</span>
          <button
            type="button"
            onClick={() => setIsCompareOpen(true)}
            className="ml-1 rounded-full bg-[#C5A059] px-3 py-1 text-[11px] font-bold text-[#1A1816]"
          >
            Buka Tabel
          </button>
          <button
            type="button"
            onClick={clearCompareProducts}
            aria-label="Hapus semua perbandingan"
            className="p-1 text-[#FAF8F5]/70 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {isCompareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1816]/60 p-4 backdrop-blur-xs no-print">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-[28px] bg-[#FAF8F5] p-6 sm:p-8 shadow-2xl border border-[#E6E0D6]">
            <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5A059]">
                  Side-by-Side Formulation Dossier
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#1A1816]">
                  Perbandingan Produk Atelier ({compareProducts.length}/3)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearCompareProducts}
                  className="rounded-full border border-[#E6E0D6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6E675F] hover:text-[#8E2323]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setIsCompareOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E6E0D6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {compareProducts.map((p) => {
                const dossier =
                  p.inciDossier ??
                  getIngredientDossier({
                    brandSlug: p.brandSlug,
                    name: p.name,
                    category: p.category,
                    heroIngredient: p.heroIngredient,
                  });
                const v0 = p.variants[0];
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-white p-5 border border-[#E6E0D6] space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                          {p.brandName}
                        </p>
                        <Link
                          href={`/product/${p.slug}`}
                          onClick={() => setIsCompareOpen(false)}
                          className="font-serif text-xl font-semibold text-[#1A1816] hover:text-[#C5A059]"
                        >
                          {p.name}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCompareProduct(p)}
                        className="text-[#6E675F] hover:text-[#8E2323]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="rounded-xl bg-[#FAF8F5] p-3 border border-[#E6E0D6] space-y-1">
                      <p className="tabular-nums text-base font-bold text-[#1A1816]">
                        {formatPrice(p.minPriceIdr)}
                      </p>
                      <p className="tabular-nums text-[11px] font-semibold text-[#C5A059]">
                        Value: {computePricePerMl(p.minPriceIdr, v0?.sizeLabel)} ({v0?.sizeLabel})
                      </p>
                    </div>

                    <dl className="space-y-2 divide-y divide-[#FAF8F5]">
                      <div className="pt-1">
                        <dt className="text-[10px] uppercase text-[#6E675F]">Hero Complex</dt>
                        <dd className="font-semibold text-[#1A1816]">{p.heroIngredient}</dd>
                      </div>
                      <div className="pt-2">
                        <dt className="text-[10px] uppercase text-[#6E675F]">Tekstur &amp; pH</dt>
                        <dd className="font-semibold text-[#1A1816]">
                          {dossier.textureTitle} • pH {dossier.phRange}
                        </dd>
                      </div>
                      <div className="pt-2">
                        <dt className="text-[10px] uppercase text-[#6E675F]">Comedogenic</dt>
                        <dd className="font-semibold text-[#1A1816]">
                          Level {dossier.comedogenicRating} / 4
                        </dd>
                      </div>
                      <div className="pt-2">
                        <dt className="text-[10px] uppercase text-[#6E675F]">Keamanan Ibu Hamil</dt>
                        <dd className="mt-0.5">
                          {dossier.pregnancySafe ? (
                            <span className="inline-flex items-center gap-1 font-bold text-[#265C3E]">
                              <ShieldCheck className="h-3.5 w-3.5" /> Aman Harian
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-bold text-[#8E2323]">
                              <ShieldAlert className="h-3.5 w-3.5" /> Mengandung Retinol
                            </span>
                          )}
                        </dd>
                      </div>
                      <div className="pt-2">
                        <dt className="text-[10px] uppercase text-[#6E675F]">Total Bahan INCI</dt>
                        <dd className="font-semibold text-[#1A1816]">
                          {dossier.fullInci.length} Senyawa Terverifikasi
                        </dd>
                      </div>
                    </dl>

                    <Link
                      href={`/product/${p.slug}`}
                      onClick={() => setIsCompareOpen(false)}
                      className="block w-full rounded-full bg-[#1A1816] py-2.5 text-center text-[11px] font-bold text-[#FAF8F5]"
                    >
                      Lihat Studio 3D →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
