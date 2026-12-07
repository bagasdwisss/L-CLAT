'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Minus,
  Plus,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { ProductCard } from '@/components/storefront/ProductCard';
import { RecentlyViewedRail } from '@/components/storefront/RecentlyViewedRail';
import { useEcommerce } from '@/context/EcommerceProvider';
import { getIngredientDossier } from '@/lib/ingredient-profiles';
import type { ProductDTO } from '@/types/ecommerce';

const LuxuryProduct3DShowcase = dynamic(
  () =>
    import('@/components/three/LuxuryProduct3D').then(
      (mod) => mod.LuxuryProduct3DShowcase
    ),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-busy="true"
        className="flex h-[510px] w-full items-center justify-center rounded-[28px] shimmer-sand border border-[#E6E0D6] font-serif text-lg text-[#6E675F]"
      >
        Memuat Botol 3D 360° &amp; Label Atelier...
      </div>
    ),
  }
);

function getPricePerMlText(priceIdr: number, sizeLabel: string): string | null {
  const match = sizeLabel.match(/(\d+(?:\.\d+)?)\s*(ml|g)/i);
  if (!match) return null;
  const vol = parseFloat(match[1]);
  if (!vol || vol <= 0) return null;
  return `Rp ${Math.round(priceIdr / vol).toLocaleString('id-ID')} / ${match[2].toLowerCase()}`;
}

export function ProductDetailClient({
  product,
  related,
}: {
  product: ProductDTO;
  related: ProductDTO[];
}) {
  const {
    formatPrice,
    addToCartGuarded,
    buyNowGuarded,
    wishlistIds,
    toggleWishlistGuarded,
    compareProducts,
    toggleCompareProduct,
    recordRecentlyViewed,
    showToast,
  } = useEcommerce();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ''
  );
  const [qty, setQty] = useState(1);
  const [engravingText, setEngravingText] = useState('');
  const [activeTab, setActiveTab] = useState<'ingredients' | 'editorial' | 'reviews'>(
    'ingredients'
  );
  const [copiedInci, setCopiedInci] = useState(false);

  const dossier = useMemo(
    () =>
      product.inciDossier ??
      getIngredientDossier({
        brandSlug: product.brandSlug,
        name: product.name,
        category: product.category,
        heroIngredient: product.heroIngredient,
      }),
    [product]
  );

  useEffect(() => {
    recordRecentlyViewed(product.slug);
  }, [product.slug, recordRecentlyViewed]);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const isWished = wishlistIds.includes(product.id);
  const isCompared = compareProducts.some((p) => p.id === product.id);
  const callbackPath = `/product/${product.slug}`;
  const pricePerMl = activeVariant
    ? getPricePerMlText(activeVariant.priceIdr, activeVariant.sizeLabel)
    : null;

  const handleCopyInci = async () => {
    try {
      await navigator.clipboard.writeText(dossier.fullInci.join(', '));
      setCopiedInci(true);
      showToast('Daftar lengkap INCI disalin ke clipboard.');
      setTimeout(() => setCopiedInci(false), 2200);
    } catch {}
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-[#6E675F]">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 font-semibold text-[#1A1816] hover:text-[#C5A059]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Koleksi
        </Link>
        <span>/</span>
        <Link href={`/catalog?brand=${product.brandSlug}`} className="hover:text-[#1A1816]">
          {product.brandName}
        </Link>
        <span>/</span>
        <span className="truncate text-[#1A1816] font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Sticky 3D 360° Realistic Bottle + Live Gold Engraving + Tactile Lighting HUD */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <LuxuryProduct3DShowcase
            product={product}
            selectedSizeLabel={activeVariant?.sizeLabel ?? '50 ml'}
            engravingText={engravingText}
          />
        </div>

        {/* Right: Product Info, Engraving, Price-per-ML, Variants & Full INCI Dossier */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/catalog?brand=${product.brandSlug}`}
                className="rounded-full bg-[#1A1816] px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#C5A059]"
              >
                {product.brandName}
              </Link>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#6E675F] border border-[#E6E0D6]">
                {product.category} • {product.brandCountry}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1A1816] border border-[#E6E0D6] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#C5A059] text-[#C5A059]" />
                {product.ratingAvg} ({product.reviewCount} Ulasan)
              </span>
              <button
                type="button"
                onClick={() => toggleCompareProduct(product)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold border transition ${
                  isCompared
                    ? 'bg-[#C5A059] text-[#1A1816] border-[#1A1816]'
                    : 'bg-white text-[#6E675F] border-[#E6E0D6] hover:border-[#C5A059] hover:text-[#1A1816]'
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
                <span>{isCompared ? 'Dibandingkan' : 'Bandingkan'}</span>
              </button>
            </div>

            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold leading-tight text-[#1A1816]">
              {product.name}
            </h1>

            <p className="mt-2 text-xs font-semibold text-[#C5A059]">
              Hero Complex: {product.heroIngredient}
            </p>
          </div>

          {activeVariant && (
            <div className="rounded-[24px] bg-white p-5 border border-[#E6E0D6] space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#6E675F]">
                    Harga Resmi Atelier ({activeVariant.sizeLabel})
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
                    <p className="tabular-nums text-2xl sm:text-3xl font-bold text-[#1A1816]">
                      {formatPrice(activeVariant.priceIdr)}
                    </p>
                    {pricePerMl && (
                      <span className="tabular-nums rounded-full bg-[#F7F1E3] px-2.5 py-0.5 text-[11px] font-bold text-[#A37B35]">
                        {pricePerMl}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <p className="font-mono text-[11px] text-[#6E675F]">
                    SKU: <strong>{activeVariant.sku}</strong>
                  </p>
                  <p
                    className={`mt-0.5 font-bold tabular-nums ${
                      activeVariant.stock > 5
                        ? 'text-[#265C3E]'
                        : activeVariant.stock > 0
                          ? 'text-[#A35C14]'
                          : 'text-[#8E2323]'
                    }`}
                  >
                    {activeVariant.stock > 0
                      ? `Stok Tersedia: ${activeVariant.stock} unit (${activeVariant.weightGram}g)`
                      : 'Stok Sedang Habis'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-[#1A1816] mb-2">
                  Pilih Varian Ukuran (Label Botol 3D Mengikuti Ukuran):
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const selected = v.id === activeVariant.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(v.id);
                          setQty(1);
                        }}
                        className={`rounded-full px-4 py-2 text-xs font-semibold transition border tabular-nums ${
                          selected
                            ? 'bg-[#1A1816] text-[#FAF8F5] border-[#1A1816]'
                            : 'bg-[#FAF8F5] text-[#1A1816] border-[#E6E0D6] hover:border-[#C5A059]'
                        }`}
                      >
                        {v.sizeLabel} — {formatPrice(v.priceIdr)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bespoke 3D Bottle Engraving (Live Gold Monogram Preview on 3D Vessel) */}
              <div className="rounded-2xl bg-[#FAF8F5] p-3.5 border border-[#E6E0D6] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="engraving-input"
                    className="inline-flex items-center gap-1.5 font-bold text-[#1A1816]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Bespoke 3D Gold Engraving (Gratis — Opsional)</span>
                  </label>
                  <span className="tabular-nums text-[10px] text-[#6E675F]">
                    {engravingText.length} / 12 karakter
                  </span>
                </div>
                <input
                  id="engraving-input"
                  type="text"
                  maxLength={12}
                  value={engravingText}
                  onChange={(e) => setEngravingText(e.target.value.toUpperCase())}
                  placeholder="Ketik inisial/nama (mis. C. WIJAYA) — langsung terukir di botol 3D!"
                  className="w-full rounded-xl bg-white px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="inline-flex items-center gap-3 rounded-full bg-[#FAF8F5] px-3.5 py-2 border border-[#E6E0D6]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="text-[#1A1816]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(Math.max(1, activeVariant.stock), q + 1))
                    }
                    aria-label="Tambah jumlah"
                    className="text-[#1A1816]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={activeVariant.stock <= 0}
                  onClick={() =>
                    addToCartGuarded(
                      activeVariant.id,
                      qty,
                      callbackPath,
                      engravingText.trim() || null
                    )
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#1A1816] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#FAF8F5] transition hover:bg-[#2C2824] disabled:opacity-40"
                >
                  <BrandIcon name="storefront/luxury-bag" size={16} className="invert" />
                  <span>Tambah ke Keranjang</span>
                </button>

                <button
                  type="button"
                  disabled={activeVariant.stock <= 0}
                  onClick={() =>
                    buyNowGuarded(
                      activeVariant.id,
                      qty,
                      callbackPath,
                      engravingText.trim() || null
                    )
                  }
                  className="rounded-full bg-[#C5A059] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#1A1816] transition hover:bg-[#D5B26E] disabled:opacity-40"
                >
                  Beli Sekarang
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlistGuarded(product.id, callbackPath)}
                  aria-label="Simpan ke Wishlist"
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${
                    isWished
                      ? 'bg-[#1A1816] border-[#C5A059]'
                      : 'bg-[#FAF8F5] border-[#E6E0D6] hover:border-[#1A1816]'
                  }`}
                >
                  <BrandIcon
                    name="storefront/wishlist"
                    size={18}
                    className={isWished ? 'invert' : ''}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Complete Clinical Formulation & INCI Tabs */}
          <div className="rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
            <div
              role="tablist"
              className="flex flex-wrap gap-5 border-b border-[#E6E0D6] pb-3 text-xs font-bold"
            >
              {[
                {
                  id: 'ingredients' as const,
                  label: `Ingredients & INCI Lengkap (${dossier.fullInci.length})`,
                },
                { id: 'editorial' as const, label: 'Deskripsi & Cara Pakai' },
                {
                  id: 'reviews' as const,
                  label: `Ulasan Terverifikasi (${product.reviews?.length ?? 0})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={
                    activeTab === tab.id
                      ? 'text-[#1A1816] border-b-2 border-[#C5A059] pb-2 -mb-[13px]'
                      : 'text-[#6E675F] hover:text-[#1A1816]'
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'ingredients' && (
              <div className="mt-5 space-y-5 text-xs">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-2xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]">
                    <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Tekstur</p>
                    <p className="mt-0.5 font-bold text-[#1A1816] line-clamp-1">
                      {dossier.textureTitle}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]">
                    <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Level pH</p>
                    <p className="mt-0.5 font-bold text-[#1A1816] tabular-nums">{dossier.phRange}</p>
                  </div>
                  <div className="rounded-2xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]">
                    <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Comedogenic</p>
                    <p className="mt-0.5 font-bold text-[#1A1816] tabular-nums">
                      Level {dossier.comedogenicRating} / 4
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]">
                    <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Fragrance</p>
                    <p className="mt-0.5 font-bold text-[#1A1816] line-clamp-1">
                      {dossier.fragranceStatus}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex items-start gap-2.5 rounded-2xl p-3.5 border ${
                    dossier.pregnancySafe
                      ? 'bg-[#ECF4EF] border-[#265C3E]/25 text-[#265C3E]'
                      : 'bg-[#FCECEC] border-[#8E2323]/30 text-[#8E2323]'
                  }`}
                >
                  {dossier.pregnancySafe ? (
                    <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold">
                      {dossier.pregnancySafe
                        ? 'Profil Aman Harian & Ibu Hamil/Menyusui'
                        : 'Perhatian Khusus Retinol (Hindari Saat Hamil/Menyusui)'}
                    </p>
                    <p className="mt-0.5 opacity-90">{dossier.pregnancyNote}</p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C5A059]">
                    Bahan Aktif Bio-Seluler Utama
                  </p>
                  {dossier.keyActives.map((act, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-[#FAF8F5] p-3.5 border border-[#E6E0D6]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-bold text-[#1A1816]">{act.name}</h3>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#C5A059] border border-[#E6E0D6]">
                          {act.role}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#6E675F]">Asal: {act.origin}</p>
                      <p className="mt-1 leading-relaxed text-[#1A1816]/85">{act.benefit}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#FAF8F5] p-3.5 border border-[#E6E0D6]">
                    <p className="font-bold text-[#1A1816] mb-1.5">Cocok Untuk Jenis Kulit:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {dossier.suitableSkinTypes.map((st) => (
                        <span
                          key={st}
                          className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#1A1816] border border-[#E6E0D6]"
                        >
                          {st}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#FAF8F5] p-3.5 border border-[#E6E0D6]">
                    <p className="font-bold text-[#1A1816] mb-1.5">Diformulasikan Tanpa:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {dossier.formulatedWithout.map((fw) => (
                        <span
                          key={fw}
                          className="rounded-full bg-[#ECF4EF] px-2.5 py-0.5 text-[10px] font-semibold text-[#265C3E]"
                        >
                          ✓ Bebas {fw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6]">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1A1816]">
                      Full INCI Composition ({dossier.fullInci.length} Bahan)
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyInci}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[10px] font-bold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
                    >
                      {copiedInci ? (
                        <>
                          <Check className="h-3 w-3 text-[#265C3E]" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Salin INCI</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dossier.fullInci.map((ing) => (
                      <span
                        key={ing}
                        className="rounded-full bg-white px-2.5 py-1 text-[11px] text-[#1A1816] border border-[#E6E0D6]"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'editorial' && (
              <div className="mt-4 space-y-4 text-xs sm:text-sm leading-relaxed text-[#6E675F]">
                <p>{product.description}</p>
                <div className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] text-xs space-y-1.5">
                  <p className="font-bold text-[#1A1816]">Profil Sensoris &amp; Tekstur:</p>
                  <p>{dossier.textureDescription}</p>
                </div>
                <div className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] text-xs space-y-1.5">
                  <p className="font-bold text-[#1A1816]">Ritual Cara Pemakaian:</p>
                  <p>{product.howToUse}</p>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="mt-4 space-y-3">
                {!product.reviews || product.reviews.length === 0 ? (
                  <p className="text-xs text-[#6E675F]">
                    Belum ada ulasan tertulis untuk produk ini. Pembeli dengan pesanan berstatus DELIVERED dapat memberikan ulasan terverifikasi melalui halaman Detail Pesanan.
                  </p>
                ) : (
                  product.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#1A1816]">{rev.userName}</span>
                          {rev.isVerifiedPurchase && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF4EF] px-2 py-0.5 text-[10px] font-bold text-[#265C3E]">
                              <CheckCircle2 className="h-3 w-3" />
                              Verified Purchase
                            </span>
                          )}
                          {rev.isFeatured && (
                            <span className="rounded-full bg-[#F7F1E3] px-2 py-0.5 text-[10px] font-bold text-[#C5A059]">
                              ★ Pilihan Editorial
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#C5A059]">
                          {'★'.repeat(rev.rating)}
                        </span>
                      </div>
                      <p className="leading-relaxed text-[#6E675F]">{rev.comment}</p>
                      {rev.conciergeReply && (
                        <div className="rounded-xl bg-white p-3 border-l-2 border-[#C5A059] text-[11px]">
                          <p className="font-bold text-[#1A1816]">
                            L&apos;ÉCLAT Beauty Concierge SCBD
                          </p>
                          <p className="mt-0.5 text-[#6E675F]">{rev.conciergeReply}</p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#E6E0D6]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            Pelengkap Ritual Kulit Anda
          </p>
          <h2 className="mt-1 mb-6 font-serif text-3xl font-semibold text-[#1A1816]">
            Complete Your Ritual
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewedRail excludeSlug={product.slug} />
    </div>
  );
}
