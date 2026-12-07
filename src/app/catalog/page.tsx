'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { ProductCard } from '@/components/storefront/ProductCard';
import type { BrandDTO, ProductDTO } from '@/types/ecommerce';

const CATEGORIES = ['all', 'Cream', 'Serum', 'Essence', 'Eye Care', 'Lotion', 'Mask', 'Cleanser'];

const PRICE_RANGES = [
  { id: 'all', label: 'Semua Harga', min: 0, max: 0 },
  { id: 'under3m', label: '< Rp 3.000.000', min: 0, max: 3000000 },
  { id: '3to7m', label: 'Rp 3 – 7 Juta', min: 3000000, max: 7000000 },
  { id: 'over7m', label: '> Rp 7.000.000', min: 7000000, max: 0 },
];

function CatalogInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [brand, setBrand] = useState(searchParams.get('brand') ?? 'all');
  const [category, setCategory] = useState(searchParams.get('category') ?? 'all');
  const [priceRange, setPriceRange] = useState('all');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc' | 'rating_desc'>('newest');
  const [page, setPage] = useState(1);

  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    const rangeObj = PRICE_RANGES.find((r) => r.id === priceRange) ?? PRICE_RANGES[0];
    const qs = new URLSearchParams();
    if (search.trim()) qs.set('search', search.trim());
    if (brand !== 'all') qs.set('brand', brand);
    if (category !== 'all') qs.set('category', category);
    if (rangeObj.min > 0) qs.set('minPrice', String(rangeObj.min));
    if (rangeObj.max > 0) qs.set('maxPrice', String(rangeObj.max));
    if (inStock) qs.set('inStock', 'true');
    qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('pageSize', '12');

    try {
      const res = await fetch(`/api/products?${qs.toString()}`, { cache: 'no-store' });
      const data = (await res.json()) as {
        products: ProductDTO[];
        brands: BrandDTO[];
        total: number;
        totalPages: number;
      };
      setProducts(data.products ?? []);
      setBrands(data.brands ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, brand, category, priceRange, inStock, sort, page]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const resetAllFilters = () => {
    setSearch('');
    setBrand('all');
    setCategory('all');
    setPriceRange('all');
    setInStock(false);
    setSort('newest');
    setPage(1);
    router.replace('/catalog');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E0D6] pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            100% Dynamic Neon.tech Catalog
          </p>
          <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-semibold text-[#1A1816]">
            Katalog Koleksi Mewah
          </h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            Menampilkan <strong>{total}</strong> produk terkurasi dari 11 Rumah Mode &amp; Skincare Dunia.
          </p>
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
              <BrandIcon name="storefront/search" size={16} />
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari produk, brand, bahan aktif..."
              aria-label="Cari katalog"
              className="w-full rounded-full bg-white py-2.5 pl-10 pr-8 text-xs text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E675F]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as typeof sort);
              setPage(1);
            }}
            aria-label="Urutkan produk"
            className="rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
          >
            <option value="newest">Urutkan: Terbaru</option>
            <option value="price_asc">Harga: Terendah ke Tertinggi</option>
            <option value="price_desc">Harga: Tertinggi ke Terendah</option>
            <option value="rating_desc">Rating Tertinggi</option>
          </select>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar Filters */}
        <aside className="lg:col-span-3 space-y-6 rounded-[24px] bg-white p-5 border border-[#E6E0D6]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#1A1816]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A059]" />
              Filter Katalog
            </span>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[11px] font-semibold text-[#C5A059] hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Category Filter */}
          <div>
            <p className="text-xs font-bold text-[#1A1816] mb-2">Kategori Skincare</p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    category === cat
                      ? 'bg-[#1A1816] text-[#FAF8F5]'
                      : 'bg-[#FAF8F5] text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]'
                  }`}
                >
                  {cat === 'all' ? 'Semua' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* 11 Luxury Brands Filter */}
          <div>
            <p className="text-xs font-bold text-[#1A1816] mb-2">11 Rumah Mode (Brand)</p>
            <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => {
                  setBrand('all');
                  setPage(1);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs transition ${
                  brand === 'all'
                    ? 'bg-[#1A1816] text-[#FAF8F5] font-bold'
                    : 'text-[#1A1816] hover:bg-[#FAF8F5]'
                }`}
              >
                <span>Semua Brand</span>
              </button>
              {brands.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBrand(b.slug);
                    setPage(1);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs transition ${
                    brand === b.slug
                      ? 'bg-[#1A1816] text-[#FAF8F5] font-bold'
                      : 'text-[#1A1816] hover:bg-[#FAF8F5]'
                  }`}
                >
                  <span className="truncate">{b.name}</span>
                  <span className="text-[10px] opacity-70">{b.productCount}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <p className="text-xs font-bold text-[#1A1816] mb-2">Rentang Harga</p>
            <div className="space-y-1.5">
              {PRICE_RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setPriceRange(r.id);
                    setPage(1);
                  }}
                  className={`block w-full rounded-xl px-3 py-1.5 text-left text-xs transition ${
                    priceRange === r.id
                      ? 'bg-[#F7F1E3] font-bold text-[#1A1816] border border-[#C5A059]'
                      : 'bg-[#FAF8F5] text-[#6E675F] hover:text-[#1A1816]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stock Toggle */}
          <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-[#E6E0D6] text-xs font-semibold text-[#1A1816]">
            <span>Hanya Stok Tersedia</span>
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => {
                setInStock(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 accent-[#1A1816]"
            />
          </label>
        </aside>

        {/* Right Product Grid + Pagination */}
        <div className="lg:col-span-9">
          {loading ? (
            <div
              role="status"
              aria-busy="true"
              className="grid grid-cols-2 md:grid-cols-3 gap-5"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 rounded-[24px] bg-white animate-pulse border border-[#E6E0D6]"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-[28px] bg-white p-14 text-center border border-[#E6E0D6]">
              <p className="font-serif text-2xl text-[#1A1816]">
                Tidak ada produk yang cocok dengan kriteria pencarian Anda
              </p>
              <p className="mt-1 text-xs text-[#6E675F]">
                Coba ubah kata kunci pencarian atau reset filter kategori dan harga.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 rounded-full bg-[#1A1816] px-6 py-2.5 text-xs font-semibold text-[#FAF8F5]"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Halaman sebelumnya"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#E6E0D6] disabled:opacity-40 hover:border-[#C5A059]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pNum = idx + 1;
                    return (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => setPage(pNum)}
                        className={`h-10 w-10 rounded-full text-xs font-bold transition ${
                          page === pNum
                            ? 'bg-[#1A1816] text-[#FAF8F5]'
                            : 'bg-white text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Halaman berikutnya"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#E6E0D6] disabled:opacity-40 hover:border-[#C5A059]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-xs">Memuat katalog 72+ produk...</div>}>
      <CatalogInner />
    </Suspense>
  );
}
