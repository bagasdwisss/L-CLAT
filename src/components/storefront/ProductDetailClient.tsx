'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Minus, Plus, Star } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { ProductCard } from '@/components/storefront/ProductCard';
import { RecentlyViewedRail } from '@/components/storefront/RecentlyViewedRail';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { ProductDTO } from '@/types/ecommerce';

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
    recordRecentlyViewed,
  } = useEcommerce();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ''
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'editorial' | 'ingredients' | 'reviews'>(
    'editorial'
  );

  useEffect(() => {
    recordRecentlyViewed(product.slug);
  }, [product.slug, recordRecentlyViewed]);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const isWished = wishlistIds.includes(product.id);
  const callbackPath = `/product/${product.slug}`;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-[#6E675F]">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 font-semibold text-[#1A1816] hover:text-[#C5A059]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Katalog
        </Link>
        <span>/</span>
        <Link href={`/catalog?brand=${product.brandSlug}`} className="hover:text-[#1A1816]">
          {product.brandName}
        </Link>
        <span>/</span>
        <span className="truncate text-[#1A1816] font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-[28px] bg-white border border-[#E6E0D6] shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.images[activeImageIdx] ?? product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />

            {/* BPOM & Authentic Seal */}
            <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold text-[#265C3E] shadow-xs border border-[#E6E0D6]">
              <BrandIcon name="storefront/authentic-shield" size={15} />
              <span>BPOM {product.bpomNumber}</span>
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`h-20 w-20 overflow-hidden rounded-2xl border-2 transition ${
                    activeImageIdx === i ? 'border-[#C5A059]' : 'border-[#E6E0D6]'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase & Variant Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={`/catalog?brand=${product.brandSlug}`}
                className="rounded-full bg-[#1A1816] px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#C5A059]"
              >
                {product.brandName}
              </Link>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#6E675F] border border-[#E6E0D6]">
                {product.category} • {product.brandCountry}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1A1816] border border-[#E6E0D6]">
                <Star className="h-3.5 w-3.5 fill-[#C5A059] text-[#C5A059]" />
                {product.ratingAvg} ({product.reviewCount} Ulasan)
              </span>
            </div>

            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold leading-tight text-[#1A1816]">
              {product.name}
            </h1>

            <p className="mt-2 text-xs font-semibold text-[#C5A059]">
              Hero Ingredient: {product.heroIngredient}
            </p>
          </div>

          {/* Dynamic Price & Live SKU Box */}
          {activeVariant && (
            <div className="rounded-[24px] bg-white p-5 border border-[#E6E0D6] space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#6E675F]">
                    Harga Resmi Atelier ({activeVariant.sizeLabel})
                  </p>
                  <p className="mt-0.5 text-2xl sm:text-3xl font-bold text-[#1A1816]">
                    {formatPrice(activeVariant.priceIdr)}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-mono text-[11px] text-[#6E675F]">
                    SKU: <strong>{activeVariant.sku}</strong>
                  </p>
                  <p
                    className={`mt-0.5 font-bold ${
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

              {/* Variant Selector */}
              <div>
                <p className="text-xs font-bold text-[#1A1816] mb-2">
                  Pilih Varian Ukuran:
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
                        className={`rounded-full px-4 py-2 text-xs font-semibold transition border ${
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

              {/* Quantity & Mandatory Login Gate Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex items-center gap-3 rounded-full bg-[#FAF8F5] px-3.5 py-2 border border-[#E6E0D6]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="text-[#1A1816]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold">{qty}</span>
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
                  onClick={() => addToCartGuarded(activeVariant.id, qty, callbackPath)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#1A1816] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#FAF8F5] transition hover:bg-[#2C2824] disabled:opacity-40"
                >
                  <BrandIcon name="storefront/luxury-bag" size={16} className="invert" />
                  <span>Tambah ke Keranjang</span>
                </button>

                <button
                  type="button"
                  disabled={activeVariant.stock <= 0}
                  onClick={() => buyNowGuarded(activeVariant.id, qty, callbackPath)}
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

          {/* Authenticity & Cold-Chain Assurance */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2.5 rounded-2xl bg-white p-3.5 border border-[#E6E0D6]">
              <BrandIcon name="storefront/authentic-shield" size={20} />
              <div>
                <p className="font-bold text-[#1A1816]">100% Authentic Guarantee</p>
                <p className="text-[11px] text-[#6E675F]">BPOM Resmi {product.bpomNumber}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl bg-white p-3.5 border border-[#E6E0D6]">
              <BrandIcon name="tracking/scbd-atelier" size={20} />
              <div>
                <p className="font-bold text-[#1A1816]">Dikirim dari SCBD</p>
                <p className="text-[11px] text-[#6E675F]">District 8 Jakarta Selatan</p>
              </div>
            </div>
          </div>

          {/* 3 Editorial Information Tabs */}
          <div className="rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
            <div role="tablist" className="flex gap-5 border-b border-[#E6E0D6] pb-3 text-xs font-bold">
              {[
                { id: 'editorial' as const, label: 'Deskripsi Editorial' },
                { id: 'ingredients' as const, label: 'Key Ingredients & Cara Pakai' },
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

            {activeTab === 'editorial' && (
              <div className="mt-4 space-y-3 text-xs sm:text-sm leading-relaxed text-[#6E675F]">
                <p>{product.description}</p>
                <p>
                  Setiap unit <strong>{product.brandName} {product.name}</strong> disimpan pada fasilitas berpendingin terkontrol 18°C di L&apos;ÉCLAT Atelier District 8 SCBD untuk menjaga potensi bio-aktif molekul hingga tiba di tangan Anda.
                </p>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#6E675F]">
                <div className="rounded-2xl bg-[#FAF8F5] p-3.5">
                  <p className="font-bold text-[#1A1816]">Bahan Aktif Utama (Hero Ingredient):</p>
                  <p className="mt-0.5 text-[#C5A059] font-semibold">{product.heroIngredient}</p>
                </div>
                <div>
                  <p className="font-bold text-[#1A1816]">Ritual Cara Pemakaian:</p>
                  <p className="mt-1">{product.howToUse}</p>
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
                      className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#1A1816]">{rev.userName}</span>
                          {rev.isVerifiedPurchase && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF4EF] px-2 py-0.5 text-[10px] font-bold text-[#265C3E]">
                              <CheckCircle2 className="h-3 w-3" />
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#C5A059]">
                          {'★'.repeat(rev.rating)}
                        </span>
                      </div>
                      <p className="mt-2 leading-relaxed text-[#6E675F]">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Complete Your Ritual Recommendations */}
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
