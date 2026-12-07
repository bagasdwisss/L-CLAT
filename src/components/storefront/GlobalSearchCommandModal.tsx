'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, FlaskConical, Search, Sparkles, X } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { ProductDTO } from '@/types/ecommerce';

const QUICK_INCI_CHIPS = [
  'Niacinamide',
  'Squalane',
  'Ceramide',
  'Retinol',
  'Pitera',
  'Miracle Broth',
  'Caviar',
  'Rose de Granville',
];

export function GlobalSearchCommandModal() {
  const pathname = usePathname();
  const router = useRouter();
  const { isSearchOpen, setIsSearchOpen, formatPrice } = useEcommerce();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  // Global Cmd/Ctrl + K shortcut (Storefront only; Admin has its own Command Palette)
  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pathname, isSearchOpen, setIsSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          cache: 'no-store',
        });
        const data = (await res.json()) as { products?: ProductDTO[] };
        if (!cancelled) setResults(data.products ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isSearchOpen]);

  if (!isSearchOpen || pathname.startsWith('/admin')) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A1816]/55 p-4 pt-20 backdrop-blur-xs no-print">
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[26px] bg-white shadow-2xl border border-[#E6E0D6]"
        role="dialog"
        aria-label="Pencarian Global Produk & Bahan Aktif INCI"
      >
        <div className="flex items-center gap-3 border-b border-[#E6E0D6] px-5 py-4">
          <Search className="h-4 w-4 text-[#C5A059]" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                setIsSearchOpen(false);
                router.push(`/catalog?search=${encodeURIComponent(query.trim())}`);
              }
            }}
            placeholder="Cari merek, nama produk, atau bahan aktif INCI (mis. Squalane, Retinol, Pitera)..."
            className="flex-1 bg-transparent text-sm text-[#1A1816] placeholder:text-[#6E675F] focus:outline-none"
          />
          <kbd className="hidden sm:inline-block rounded-md bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-bold text-[#6E675F] border border-[#E6E0D6]">
            ESC
          </kbd>
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="p-1 text-[#6E675F] hover:text-[#1A1816]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick INCI Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E6E0D6] bg-[#FAF8F5] px-5 py-2.5 text-[11px]">
          <span className="inline-flex items-center gap-1 font-bold text-[#6E675F] mr-1">
            <FlaskConical className="h-3 w-3 text-[#C5A059]" />
            INCI Populer:
          </span>
          {QUICK_INCI_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(chip)}
              className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[420px] overflow-y-auto p-3 space-y-1.5">
          {loading ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 w-full rounded-2xl shimmer-sand" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#6E675F]">
              Tidak ditemukan produk atau formula INCI yang cocok dengan &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.slug}`}
                onClick={() => setIsSearchOpen(false)}
                className="flex items-center gap-3.5 rounded-2xl p-2.5 transition hover:bg-[#FAF8F5]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.images[0]}
                  alt={p.name}
                  className="h-12 w-12 rounded-xl object-cover border border-[#E6E0D6]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                      {p.brandName}
                    </span>
                    <span className="text-[10px] text-[#6E675F]">• {p.category}</span>
                  </div>
                  <p className="truncate font-serif text-base font-semibold text-[#1A1816]">
                    {p.name}
                  </p>
                  <p className="truncate text-[11px] text-[#6E675F]">
                    <Sparkles className="mr-1 inline h-3 w-3 text-[#C5A059]" />
                    {p.heroIngredient}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="tabular-nums text-xs font-bold text-[#1A1816]">
                    {formatPrice(p.minPriceIdr)}
                  </p>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#C5A059]">
                    3D Studio <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
