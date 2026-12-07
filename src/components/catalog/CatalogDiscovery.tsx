'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  ScanFace,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { BRANDS, CONTOUR_CATEGORIES, PRODUCTS } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import { evaluateProductForScan, formatCurrency } from '@/lib/recommendation-engine';
import { VesselThumbnail } from '@/components/three/VesselThumbnail';
import { RoutineBuilderView } from '@/components/catalog/RoutineBuilderView';
import { BrandId, ContourCategory } from '@/types/skincare';

function CategoryCircularIcon({ categoryId }: { categoryId: ContourCategory }) {
  return (
    <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true">
      {categoryId === 'lifting' && (
        <g fill="none" stroke="#1F3A68" strokeWidth="1.8" strokeLinecap="round">
          <path d="M18 28 C20 44, 28 50, 32 51 C36 50, 44 44, 46 28" />
          <path d="M22 44 L16 32 M16 32 L22 34 M16 32 L15 38" stroke="#C59B43" />
          <path d="M42 44 L48 32 M48 32 L42 34 M48 32 L49 38" stroke="#C59B43" />
        </g>
      )}
      {categoryId === 'barrier' && (
        <g fill="none" stroke="#1D4D3E" strokeWidth="1.8" strokeLinecap="round">
          <path d="M32 14 L46 20 V32 C46 42 39 48 32 51 C25 48 18 42 18 32 V20 Z" />
          <circle cx="32" cy="32" r="6" stroke="#C59B43" />
        </g>
      )}
      {categoryId === 'brightening' && (
        <g fill="none" stroke="#A87D2D" strokeWidth="1.8" strokeLinecap="round">
          <path d="M32 14 L36 28 L50 32 L36 36 L32 50 L28 36 L14 32 L28 28 Z" />
          <circle cx="32" cy="32" r="3" fill="#C59B43" />
        </g>
      )}
      {categoryId === 'anti-aging' && (
        <g fill="none" stroke="#7A4924" strokeWidth="1.8" strokeLinecap="round">
          <path d="M16 26 Q32 18 48 26" />
          <path d="M16 34 Q32 26 48 34" stroke="#C59B43" />
          <path d="M20 42 Q32 36 44 42" />
        </g>
      )}
      {categoryId === 'calming' && (
        <g fill="none" stroke="#8C4E5E" strokeWidth="1.8" strokeLinecap="round">
          <path d="M32 16 C39 24 44 30 44 37 A12 12 0 1 1 20 37 C20 30 25 24 32 16 Z" />
          <path d="M28 38 Q32 43 37 37" stroke="#C59B43" />
        </g>
      )}
    </svg>
  );
}

export function CatalogDiscovery({ initialTab = 'all' }: { initialTab?: 'all' | 'ai' | 'ritual' }) {
  const { lang, latestScan, addToCart } = useStore();

  const [activeTab, setActiveTab] = useState<'all' | 'ai' | 'ritual'>(initialTab);
  const [selectedCategory, setSelectedCategory] = useState<ContourCategory | 'all'>('all');
  const [selectedBrand, setSelectedBrand] = useState<BrandId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const evaluatedProducts = useMemo(() => {
    return PRODUCTS.map((product) => ({
      product,
      evalResult: evaluateProductForScan(product, latestScan),
    }));
  }, [latestScan]);

  const filteredProducts = useMemo(() => {
    let list = [...evaluatedProducts];

    if (activeTab === 'ai') {
      list = list
        .filter((item) => item.evalResult.matchScore >= 90)
        .sort((a, b) => b.evalResult.matchScore - a.evalResult.matchScore);
    }

    if (selectedCategory !== 'all') {
      list = list.filter((item) => item.product.categories.includes(selectedCategory));
    }

    if (selectedBrand !== 'all') {
      list = list.filter((item) => item.product.brandId === selectedBrand);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        ({ product }) =>
          product.name.toLowerCase().includes(q) ||
          product.brandName.toLowerCase().includes(q) ||
          product.signatureActive.toLowerCase().includes(q) ||
          product.subtitle[lang].toLowerCase().includes(q)
      );
    }

    return list;
  }, [evaluatedProducts, activeTab, selectedCategory, selectedBrand, searchQuery, lang]);

  const tabs: { id: 'all' | 'ai' | 'ritual'; label: string }[] = [
    { id: 'all', label: lang === 'id' ? 'Semua Produk' : 'All Creations' },
    { id: 'ai', label: lang === 'id' ? 'Rekomendasi AI' : 'AI Curated' },
    { id: 'ritual', label: lang === 'id' ? 'Rutinitas AM/PM' : 'AM/PM Ritual' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Editorial Hero & AI Scan Banner */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C59B43]">
            {lang === 'id'
              ? 'Haute Skincare • Transparansi Klinis & AI Kontur'
              : 'Haute Skincare • Clinical Transparency & Contour AI'}
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#141414]">
            {lang === 'id'
              ? 'Kurasi Presisi untuk Kontur Wajah Anda'
              : 'Precision Luxury for Your Facial Architecture'}
          </h1>
        </div>

        {/* Live AI Scan Pill Card */}
        <Link
          href="/scanner"
          className="group flex items-center justify-between gap-4 rounded-[24px] bg-white px-5 py-3.5 shadow-[0_8px_24px_rgba(20,20,20,0.05)] border border-[#E5E2DC] transition hover:border-[#C59B43]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#141414] text-[#C59B43]">
              <ScanFace className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6E6A66]">
                {latestScan
                  ? lang === 'id'
                    ? 'Profil Kontur Aktif'
                    : 'Active Contour Profile'
                  : lang === 'id'
                    ? 'Mulai Analisis Kamera'
                    : 'Launch Camera Analysis'}
              </p>
              <p className="font-serif text-lg font-semibold text-[#141414]">
                {latestScan
                  ? latestScan.summaryHeadline[lang]
                  : lang === 'id'
                    ? 'Pindai 468 Titik Kontur Wajah'
                    : 'Scan 468 Facial Landmarks'}
              </p>
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F4F2] text-[#141414] transition group-hover:bg-[#141414] group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </Link>
      </div>

      {/* TOP NAVIGATION TABS WITH CHAMPAGNE GOLD UNDERLINE (Design System 3.3) */}
      <div className="mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E2DC]">
        <div role="tablist" aria-label="Catalog sections" className="flex items-center gap-6 sm:gap-8">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3.5 text-sm font-semibold transition-colors ${
                  active ? 'text-[#141414]' : 'text-[#6E6A66] hover:text-[#141414]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {tab.id === 'ai' && <Sparkles className="h-3.5 w-3.5 text-[#C59B43]" />}
                  {tab.label}
                </span>
                {active && (
                  <motion.span
                    layoutId="catalog-gold-underline"
                    className="absolute inset-x-0 -bottom-[1px] h-[2.5px] rounded-full bg-[#C59B43]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Search Input (hidden on Ritual tab) */}
        {activeTab !== 'ritual' && (
          <div className="relative mb-2.5 w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6A66]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'Cari merek, produk, atau bahan aktif...'
                  : 'Search maison, creation, or active...'
              }
              aria-label={lang === 'id' ? 'Cari katalog skincare' : 'Search skincare catalog'}
              className="w-full rounded-full bg-white py-2 pl-10 pr-8 text-xs text-[#141414] placeholder:text-[#6E6A66] border border-[#E5E2DC] focus:border-[#C59B43] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E6A66] hover:text-[#141414]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* TAB 3: PERSONALIZED AM/PM ROUTINE BUILDER */}
      {activeTab === 'ritual' ? (
        <RoutineBuilderView />
      ) : (
        <>
          {/* CIRCULAR VISUAL CATEGORIES (Target Kontur & Kulit — Design System 3.3) */}
          <div className="mb-7">
            <div className="flex items-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar py-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="group flex shrink-0 flex-col items-center gap-2"
              >
                <div
                  className={`flex h-16 w-16 sm:h-[72px] sm:w-[72px] items-center justify-center rounded-full border transition-all ${
                    selectedCategory === 'all'
                      ? 'border-[#141414] bg-[#141414] text-white ring-4 ring-[#C59B43]/25'
                      : 'border-[#E5E2DC] bg-white text-[#141414] group-hover:border-[#C59B43]'
                  }`}
                >
                  <span className="font-serif text-sm font-semibold tracking-wider">ALL</span>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold text-[#141414]">
                    {lang === 'id' ? 'Semua' : 'All'}
                  </p>
                  <p className="text-[10px] text-[#6E6A66]">
                    {lang === 'id' ? 'Koleksi' : 'Targets'}
                  </p>
                </div>
              </button>

              {CONTOUR_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(active ? 'all' : cat.id)
                    }
                    className="group flex shrink-0 flex-col items-center gap-2"
                  >
                    <div
                      className={`flex h-16 w-16 sm:h-[72px] sm:w-[72px] items-center justify-center rounded-full bg-gradient-to-br ${cat.bgGradient} transition-all ${
                        active
                          ? 'ring-2 ring-[#141414] ring-offset-2 ring-offset-[#F5F4F2] scale-105'
                          : 'border border-[#E5E2DC] group-hover:scale-105'
                      }`}
                    >
                      <CategoryCircularIcon categoryId={cat.id} />
                    </div>
                    <div className="text-center">
                      <p
                        className={`text-xs ${
                          active ? 'font-bold text-[#141414]' : 'font-medium text-[#141414]'
                        }`}
                      >
                        {cat.label[lang]}
                      </p>
                      <p className="text-[10px] text-[#6E6A66]">{cat.sublabel[lang]}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* HORIZONTAL BRAND FILTER PILLS (Design System 3.3) */}
          <div className="mb-8 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setSelectedBrand('all')}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedBrand === 'all'
                  ? 'bg-[#141414] text-white'
                  : 'bg-white text-[#141414] border border-[#E5E2DC] hover:border-[#141414]'
              }`}
            >
              {lang === 'id' ? 'Semua Maison' : 'All Maisons'}
            </button>

            {BRANDS.map((brand) => {
              const active = selectedBrand === brand.id;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => setSelectedBrand(active ? 'all' : brand.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-[#141414] text-white font-semibold'
                      : 'bg-white text-[#141414] border border-[#E5E2DC] hover:border-[#141414]'
                  }`}
                >
                  {brand.name}
                </button>
              );
            })}
          </div>

          {/* STAGGERED 2-COLUMN MASONRY GRID (MOBILE) / 4-COLUMN GRID (DESKTOP) */}
          {filteredProducts.length === 0 ? (
            <div
              role="status"
              className="rounded-[28px] bg-white px-6 py-16 text-center border border-[#E5E2DC]"
            >
              <p className="font-serif text-2xl text-[#141414]">
                {lang === 'id'
                  ? 'Tidak ada produk yang cocok dengan filter Anda'
                  : 'No creations match your current filters'}
              </p>
              <p className="mt-1 text-xs text-[#6E6A66]">
                {lang === 'id'
                  ? 'Coba hapus filter merek atau kategori kontur untuk menjelajahi seluruh koleksi.'
                  : 'Reset maison or contour target filters to explore the full collection.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedBrand('all');
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-full bg-[#141414] px-5 py-2.5 text-xs font-semibold text-white"
              >
                {lang === 'id' ? 'Reset Filter' : 'Reset Filters'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 items-start">
              {filteredProducts.map(({ product, evalResult }, index) => {
                // Editorial staggered masonry vertical rhythm on odd columns
                const staggerClass =
                  index % 2 === 1 ? 'mt-4 sm:mt-7 lg:mt-6' : '';

                return (
                  <motion.article
                    key={product.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`group relative flex flex-col rounded-[28px] bg-white p-3 sm:p-4 shadow-[0_8px_24px_rgba(20,20,20,0.04)] border border-[#E5E2DC]/80 transition-all hover:shadow-[0_16px_38px_rgba(20,20,20,0.08)] hover:border-[#C59B43]/70 ${staggerClass}`}
                  >
                    {/* Top-left AI Match Score Badge */}
                    <div className="relative">
                      <Link href={`/product/${product.slug}`} className="block">
                        <VesselThumbnail
                          vessel={product.vessel}
                          brandName={product.brandName}
                        />
                      </Link>

                      <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-[#EDF5EF]/95 px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold text-[#2E6F40] backdrop-blur-sm">
                        {evalResult.matchScore}% Match
                      </span>

                      {/* Quick Add Floating Circle */}
                      <button
                        type="button"
                        onClick={() => addToCart(product.id)}
                        aria-label={`${lang === 'id' ? 'Tambah' : 'Add'} ${product.name}`}
                        className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#141414] text-white shadow-md transition hover:scale-105 hover:bg-[#C59B43] hover:text-[#141414]"
                      >
                        <ShoppingBag className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Product Info Block */}
                    <div className="mt-3.5 flex flex-1 flex-col justify-between px-1">
                      <div>
                        <p className="text-sm sm:text-base font-bold text-[#141414]">
                          {formatCurrency(product.priceIdr, product.priceUsd, lang)}
                        </p>

                        <Link
                          href={`/product/${product.slug}`}
                          className="mt-1 block font-serif text-lg sm:text-xl font-semibold leading-snug text-[#141414] group-hover:text-[#C59B43] transition-colors"
                        >
                          {product.name}
                        </Link>

                        <p className="mt-0.5 line-clamp-2 text-[11px] sm:text-xs text-[#6E6A66]">
                          {product.subtitle[lang]}
                        </p>
                      </div>

                      {/* Volume & Subtle Side-Effect Warning Indicator Dot (Design System 3.3) */}
                      <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-[#F5F4F2]">
                        <span className="text-[10px] sm:text-[11px] font-medium text-[#6E6A66]">
                          {product.volume}
                        </span>

                        {evalResult.hasPersonalWarning && (
                          <span
                            title={evalResult.personalWarnings[0]?.[lang]}
                            className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]"
                          >
                            <AlertCircle className="h-2.5 w-2.5" />
                            <span className="hidden sm:inline">
                              {lang === 'id' ? 'Catatan' : 'Note'}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
