'use client';

import React, { useEffect, useState } from 'react';
import { useEcommerce } from '@/context/EcommerceProvider';
import { ProductCard } from './ProductCard';
import type { ProductDTO } from '@/types/ecommerce';

export function RecentlyViewedRail({ excludeSlug }: { excludeSlug?: string }) {
  const { recentlyViewedSlugs } = useEcommerce();
  const [items, setItems] = useState<ProductDTO[]>([]);

  useEffect(() => {
    const slugs = recentlyViewedSlugs.filter((s) => s !== excludeSlug).slice(0, 4);
    if (slugs.length === 0) {
      setItems([]);
      return;
    }
    fetch('/api/products?pageSize=80')
      .then((r) => r.json())
      .then((data: { products?: ProductDTO[] }) => {
        const all = data.products ?? [];
        const matched = slugs
          .map((slug) => all.find((p) => p.slug === slug))
          .filter((p): p is ProductDTO => Boolean(p));
        setItems(matched);
      })
      .catch(() => {});
  }, [recentlyViewedSlugs, excludeSlug]);

  if (items.length === 0) return null;

  return (
    <section className="mt-14 pt-10 border-t border-[#E6E0D6]">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Jejak Eksplorasi Anda
        </p>
        <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1A1816]">
          Baru Saja Dilihat
        </h2>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
