'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Baby,
  CheckCircle2,
  Clock,
  Droplets,
  Heart,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { PRODUCTS } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import {
  detectIngredientConflicts,
  evaluateProductForScan,
  formatCurrency,
} from '@/lib/recommendation-engine';
import { Product } from '@/types/skincare';

// Load Three.js Canvas strictly on client to guarantee clean Next.js SSR
const LuxuryVesselShowcase = dynamic(
  () =>
    import('@/components/three/LuxuryVessel3D').then((mod) => mod.LuxuryVesselShowcase),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-busy="true"
        className="flex h-[440px] w-full items-center justify-center rounded-[28px] lg:rounded-[32px] bg-[#ECE9E2]/60 animate-pulse border border-[#E5E2DC]"
      >
        <span className="font-serif text-lg text-[#6E6A66]">
          Preparing 3D Atelier Showcase...
        </span>
      </div>
    ),
  }
);

export function ProductDetailView({ product }: { product: Product }) {
  const {
    lang,
    latestScan,
    addToCart,
    cartProducts,
    wishlist,
    toggleWishlist,
    setIsVerifierOpen,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'benefits' | 'risks' | 'conflicts'>('benefits');

  const evalResult = useMemo(
    () => evaluateProductForScan(product, latestScan),
    [product, latestScan]
  );

  // Detect live conflicts between THIS product and items already in the user's Shopping Bag
  const potentialBagConflicts = useMemo(() => {
    const bagItems = cartProducts.map((c) => c.product);
    const combined = bagItems.some((p) => p.id === product.id)
      ? bagItems
      : [...bagItems, product];
    return detectIngredientConflicts(combined).filter((c) =>
      c.productIds.includes(product.id)
    );
  }, [cartProducts, product]);

  // Also list catalog-wide known conflicts so user sees transparent active-ingredient warnings even if cart is empty
  const catalogConflicts = useMemo(() => {
    return detectIngredientConflicts(PRODUCTS).filter((c) =>
      c.productIds.includes(product.id)
    );
  }, [product]);

  const isWishlisted = wishlist.includes(product.id);
  const isSensitiveSkinDetected = Boolean(
    latestScan && latestScan.metrics.rednessSensitivity >= 58
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-4 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN: STICKY 3D INTERACTIVE SHOWCASE (Design System 3.2 & 4.3) */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="relative h-[460px] sm:h-[540px] lg:h-[620px]">
            {/* Floating Circular Back & Wishlist Buttons */}
            <Link
              href="/"
              aria-label={lang === 'id' ? 'Kembali' : 'Back'}
              className="absolute left-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-[#141414] shadow-[0_8px_24px_rgba(20,20,20,0.06)] backdrop-blur-md border border-[#E5E2DC] transition hover:bg-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className="absolute right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-[#141414] shadow-[0_8px_24px_rgba(20,20,20,0.06)] backdrop-blur-md border border-[#E5E2DC] transition hover:bg-white"
            >
              <Heart
                className={`h-5 w-5 transition ${
                  isWishlisted ? 'fill-[#991B1B] text-[#991B1B]' : 'text-[#141414]'
                }`}
              />
            </button>

            <LuxuryVesselShowcase product={product} lang={lang} />
          </div>
        </div>

        {/* RIGHT COLUMN: PRODUCT INFO, TRANSPARENCY MATRIX & STICKY CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          {/* Badge Pill Row: Match %, Brand Pill, Rating (Design System 3.2) */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF5EF] px-3.5 py-1 text-xs font-semibold text-[#2E6F40]">
              <Sparkles className="h-3.5 w-3.5" />
              {evalResult.matchScore}% Match
            </span>

            <span className="rounded-full bg-[#141414] px-3.5 py-1 text-xs font-semibold text-white">
              {product.brandName}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#141414] border border-[#E5E2DC]">
              <Star className="h-3.5 w-3.5 fill-[#C59B43] text-[#C59B43]" />
              {product.rating} ({product.reviewCount})
            </span>

            <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#6E6A66] border border-[#E5E2DC]">
              {product.volume}
            </span>
          </div>

          {/* Serif Title & Poetic Description */}
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-[#141414]">
              {product.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-[#C59B43]">
              {product.subtitle[lang]}
            </p>
            <p className="mt-3.5 text-sm leading-relaxed text-[#6E6A66]">
              {product.poeticDescription[lang]}
            </p>
          </div>

          {/* AI Personal Scan Rationale Box */}
          <div className="rounded-[24px] bg-white p-4 border border-[#E5E2DC] shadow-[0_6px_20px_rgba(20,20,20,0.03)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2E6F40]">
                  {lang === 'id' ? 'Analisis Kecocokan AI' : 'AI Compatibility Verdict'}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[#141414]">
                  {evalResult.matchReason[lang]}
                </p>
              </div>
              <Link
                href="/scanner"
                className="shrink-0 rounded-full bg-[#F5F4F2] px-3 py-1.5 text-[11px] font-semibold text-[#141414] hover:bg-[#E5E2DC]"
              >
                {lang === 'id' ? 'Uji Kamera' : 'Face Scan'}
              </Link>
            </div>
          </div>

          {/* Live Bag Conflict Banner if conflicting with cart right now */}
          {potentialBagConflicts.length > 0 && (
            <div
              role="alert"
              className="rounded-[24px] bg-[#FEE2E2] p-4 border border-[#991B1B]/25 text-[#991B1B]"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="space-y-1 text-xs">
                  <p className="font-bold">{potentialBagConflicts[0].title[lang]}</p>
                  <p>{potentialBagConflicts[0].explanation[lang]}</p>
                  <p className="font-semibold text-[#141414]">
                    {potentialBagConflicts[0].resolution[lang]}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* PANEL TRANSPARANSI EFEK BAIK & EFEK BURUK (Segmented Tabs — PRD 4.3 & Design System 3.2) */}
          <div className="rounded-[28px] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(20,20,20,0.04)] border border-[#E5E2DC]">
            <div
              role="tablist"
              aria-label="Clinical benefits and risk matrix"
              className="grid grid-cols-3 gap-1.5 rounded-full bg-[#F5F4F2] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'benefits'}
                onClick={() => setActiveTab('benefits')}
                className={`rounded-full py-2 px-2 text-xs font-semibold transition ${
                  activeTab === 'benefits'
                    ? 'bg-[#141414] text-white shadow-sm'
                    : 'text-[#6E6A66] hover:text-[#141414]'
                }`}
              >
                {lang === 'id' ? 'Efek Baik' : 'Clinical Benefits'}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'risks'}
                onClick={() => setActiveTab('risks')}
                className={`inline-flex items-center justify-center gap-1 rounded-full py-2 px-2 text-xs font-semibold transition ${
                  activeTab === 'risks'
                    ? 'bg-[#141414] text-white shadow-sm'
                    : 'text-[#6E6A66] hover:text-[#141414]'
                }`}
              >
                <span>{lang === 'id' ? 'Efek Buruk' : 'Risks & Warnings'}</span>
                {evalResult.hasPersonalWarning && (
                  <span className="h-2 w-2 rounded-full bg-[#B45309]" />
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'conflicts'}
                onClick={() => setActiveTab('conflicts')}
                className={`inline-flex items-center justify-center gap-1 rounded-full py-2 px-2 text-xs font-semibold transition ${
                  activeTab === 'conflicts'
                    ? 'bg-[#141414] text-white shadow-sm'
                    : 'text-[#6E6A66] hover:text-[#141414]'
                }`}
              >
                <span>{lang === 'id' ? 'Bahan & Konflik' : 'INCI & Conflicts'}</span>
                {potentialBagConflicts.length > 0 && (
                  <span className="h-2 w-2 rounded-full bg-[#991B1B]" />
                )}
              </button>
            </div>

            {/* TAB 1: EFEK BAIK (CLINICAL BENEFITS) */}
            {activeTab === 'benefits' && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#EDF5EF] px-4 py-3 text-xs text-[#2E6F40]">
                  <span className="font-semibold">
                    {lang === 'id' ? 'Bahan Aktif Kunci:' : 'Signature Active:'}{' '}
                    <strong>{product.signatureActive}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Clock className="h-3.5 w-3.5" />
                    {product.timelineWeeks[lang]}
                  </span>
                </div>

                <div className="space-y-3">
                  {product.benefits.map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 rounded-2xl bg-[#F5F4F2] p-4"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6F40]" />
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-[#141414]">
                          {b.title[lang]}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#6E6A66]">
                          {b.detail[lang]}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E5E2DC] p-3.5 text-xs text-[#6E6A66]">
                  <strong className="text-[#141414]">
                    {lang === 'id' ? 'Takaran & Waktu Pakai:' : 'Recommended Dosage:'}
                  </strong>{' '}
                  {product.dosage[lang]} ({product.timeOfUse.replace('_', ' & ')})
                </div>
              </div>
            )}

            {/* TAB 2: EFEK BURUK & PERINGATAN (RISKS & WARNINGS) */}
            {activeTab === 'risks' && (
              <div className="mt-5 space-y-3.5">
                {/* 1. Comedogenic Risk Meter */}
                <div
                  className={`rounded-2xl p-4 border ${
                    product.risks.comedogenicLevel >= 3
                      ? 'bg-[#FEF3C7]/65 border-[#B45309]/30'
                      : 'bg-[#F5F4F2] border-[#E5E2DC]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                      <Droplets className="h-4 w-4 text-[#B45309]" />
                      {lang === 'id' ? 'Risiko Comedogenic (Pori)' : 'Comedogenic Pore Index'}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        product.risks.comedogenicLevel >= 3
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : 'bg-[#EDF5EF] text-[#2E6F40]'
                      }`}
                    >
                      Level {product.risks.comedogenicLevel} / 4
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E6A66]">
                    {product.risks.comedogenicNote[lang]}
                  </p>
                </div>

                {/* 2. Fragrance Warning (Auto-highlighted amber if sensitive skin detected in scan!) */}
                <div
                  className={`rounded-2xl p-4 border ${
                    product.risks.hasFragrance && isSensitiveSkinDetected
                      ? 'bg-[#FEF3C7] border-[#B45309]'
                      : product.risks.hasFragrance
                        ? 'bg-[#FEF3C7]/45 border-[#B45309]/25'
                        : 'bg-[#EDF5EF]/60 border-[#2E6F40]/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                      <ShieldAlert className="h-4 w-4 text-[#B45309]" />
                      {lang === 'id' ? 'Status Fragrance / Parfum' : 'Fragrance & Allergen Profile'}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        product.risks.hasFragrance
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : 'bg-[#EDF5EF] text-[#2E6F40]'
                      }`}
                    >
                      {product.risks.hasFragrance
                        ? lang === 'id'
                          ? 'Mengandung Fragrance'
                          : 'Contains Fragrance'
                        : lang === 'id'
                          ? 'Bebas Parfum Sintetis'
                          : 'Fragrance-Free'}
                    </span>
                  </div>
                  {product.risks.hasFragrance && isSensitiveSkinDetected && (
                    <p className="mt-1.5 text-[11px] font-bold text-[#B45309]">
                      {lang === 'id'
                        ? `★ Disorot Otomatis: Hasil scan Anda mendeteksi sensitivitas/kemerahan (${latestScan?.metrics.rednessSensitivity}%).`
                        : `★ Auto-Highlighted: Your scan detected elevated redness sensitivity (${latestScan?.metrics.rednessSensitivity}%).`}
                    </p>
                  )}
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6A66]">
                    {product.risks.fragranceNote[lang]}
                  </p>
                </div>

                {/* 3. Purging / Bio-Ferment / Fungal Acne Risk */}
                <div
                  className={`rounded-2xl p-4 border ${
                    product.risks.purgingOrFermentRisk !== 'none'
                      ? 'bg-[#FEF3C7]/55 border-[#B45309]/25'
                      : 'bg-[#F5F4F2] border-[#E5E2DC]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#141414]">
                      {lang === 'id'
                        ? 'Risiko Purging & Bio-Fermentasi'
                        : 'Purging & Bio-Ferment Reactivity'}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#141414] border border-[#E5E2DC]">
                      {product.risks.purgingOrFermentRisk === 'none'
                        ? lang === 'id'
                          ? 'Nol Risiko Purging'
                          : 'Zero Purging'
                        : product.risks.purgingOrFermentRisk === 'mild-ferment'
                          ? lang === 'id'
                            ? 'Perhatian Fermentasi'
                            : 'Bio-Ferment Note'
                          : lang === 'id'
                            ? 'Potensi Purging Aktif'
                            : 'Active Turnover Phase'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E6A66]">
                    {product.risks.purgingNote[lang]}
                  </p>
                </div>

                {/* 4. Pregnancy & Nursing Safety */}
                <div
                  className={`rounded-2xl p-4 border ${
                    !product.risks.pregnancySafe
                      ? 'bg-[#FEE2E2] border-[#991B1B]/35'
                      : 'bg-[#EDF5EF]/60 border-[#2E6F40]/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                      <Baby
                        className={`h-4 w-4 ${
                          product.risks.pregnancySafe ? 'text-[#2E6F40]' : 'text-[#991B1B]'
                        }`}
                      />
                      {lang === 'id'
                        ? 'Keamanan Ibu Hamil & Menyusui'
                        : 'Pregnancy & Nursing Safety'}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        product.risks.pregnancySafe
                          ? 'bg-[#EDF5EF] text-[#2E6F40]'
                          : 'bg-[#991B1B] text-white'
                      }`}
                    >
                      {product.risks.pregnancySafe
                        ? lang === 'id'
                          ? 'Aman'
                          : 'Pregnancy Safe'
                        : lang === 'id'
                          ? 'Hindari (Retinol)'
                          : 'Avoid (Retinoid)'}
                    </span>
                  </div>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      product.risks.pregnancySafe ? 'text-[#6E6A66]' : 'text-[#991B1B] font-medium'
                    }`}
                  >
                    {product.risks.pregnancyNote[lang]}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 3: BAHAN & KONFLIK (INCI & CONFLICTS) */}
            {activeTab === 'conflicts' && (
              <div className="mt-5 space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#6E6A66]">
                    {lang === 'id' ? 'Komposisi Aktif Utama (INCI)' : 'Key Active INCI Highlights'}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {product.inciHighlights.map((ing) => (
                      <span
                        key={ing}
                        className="rounded-full bg-[#F5F4F2] px-3 py-1 text-xs font-medium text-[#141414] border border-[#E5E2DC]"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#E5E2DC] pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#6E6A66]">
                    {lang === 'id'
                      ? 'Pemeriksa Bentrok Bahan Aktif (Keranjang & Katalog)'
                      : 'Ingredient Conflict Matrix (Bag & Catalog)'}
                  </h3>

                  {catalogConflicts.length === 0 ? (
                    <div className="mt-2.5 rounded-2xl bg-[#EDF5EF] p-3.5 text-xs text-[#2E6F40]">
                      {lang === 'id'
                        ? 'Formula ini bersifat harmonis (biomimetik/barrier-friendly) dan aman dilayer bersama seluruh serum maupun krim di koleksi L’ÉCLAT.'
                        : 'This biomimetic formula layers harmoniously with every serum, essence, and cream across the L’ÉCLAT vault.'}
                    </div>
                  ) : (
                    <div className="mt-2.5 space-y-2.5">
                      {catalogConflicts.map((c) => {
                        const inBag = potentialBagConflicts.some((bc) => bc.id === c.id);
                        return (
                          <div
                            key={c.id}
                            className={`rounded-2xl p-3.5 text-xs border ${
                              inBag
                                ? 'bg-[#FEE2E2] border-[#991B1B] text-[#991B1B]'
                                : 'bg-[#FEF3C7]/60 border-[#B45309]/30 text-[#141414]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold">{c.title[lang]}</span>
                              {inBag && (
                                <span className="rounded-full bg-[#991B1B] px-2 py-0.5 text-[10px] font-bold text-white">
                                  {lang === 'id' ? 'Ada di Keranjang!' : 'In Your Bag'}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[#6E6A66]">{c.explanation[lang]}</p>
                            <p className="mt-1 font-semibold text-[#141414]">
                              {c.resolution[lang]}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Authenticity Guarantee Link */}
                <button
                  type="button"
                  onClick={() => setIsVerifierOpen(true)}
                  className="w-full rounded-2xl bg-[#F5F4F2] p-3 text-left text-xs text-[#6E6A66] transition hover:bg-[#EAE6DF]"
                >
                  <strong className="text-[#141414]">
                    {lang === 'id'
                      ? 'Jaminan Keaslian Rantai Dingin 100% →'
                      : '100% Cold-Chain Authenticity Guarantee →'}
                  </strong>{' '}
                  {lang === 'id'
                    ? 'Verifikasi kode batch produksi resmi di sini.'
                    : 'Verify official atelier batch codes here.'}
                </button>
              </div>
            )}
          </div>

          {/* DESKTOP & MOBILE STICKY BOTTOM ACTION BAR (Exact Reference Pill Style — Design System 3.2) */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E2DC] bg-white/92 px-4 py-3.5 backdrop-blur-xl lg:static lg:rounded-[28px] lg:border lg:bg-white lg:p-5 lg:shadow-[0_12px_30px_rgba(20,20,20,0.05)]">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6E6A66]">
                  Final Price
                </p>
                <p className="text-xl sm:text-2xl font-bold text-[#141414]">
                  {formatCurrency(product.priceIdr, product.priceUsd, lang)}
                </p>
              </div>

              {/* Obsidian Black Pill CTA with Shopping Bag Icon inside Crisp White Circle */}
              <button
                type="button"
                onClick={() => addToCart(product.id, true)}
                className="group inline-flex items-center gap-3 rounded-full bg-[#141414] py-2 pl-6 pr-2 text-sm font-semibold text-white shadow-[0_10px_26px_rgba(20,20,20,0.18)] transition hover:bg-[#262626] active:scale-[0.99]"
              >
                <span>{lang === 'id' ? 'Add to Cart' : 'Add to Cart'}</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#141414] transition-transform group-hover:scale-105">
                  <ShoppingBag className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
