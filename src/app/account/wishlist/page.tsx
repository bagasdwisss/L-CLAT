'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { ProductCard } from '@/components/storefront/ProductCard';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { ProductDTO } from '@/types/ecommerce';

export default function WishlistPage() {
  const { wishlistIds } = useEcommerce();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/wishlist', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { products?: ProductDTO[] }) => setProducts(d.products ?? []))
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#E6E0D6] pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Koleksi Pribadi Anda
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1A1816]">
          Daftar Wishlist ({products.length})
        </h1>
      </div>

      {loading ? (
        <div className="mt-8 text-xs text-[#6E675F]">Memuat daftar Wishlist...</div>
      ) : products.length === 0 ? (
        <div className="mt-10 rounded-[28px] bg-white p-14 text-center border border-[#E6E0D6] space-y-4">
          <BrandIcon name="storefront/wishlist" size={28} />
          <h2 className="font-serif text-2xl text-[#1A1816]">
            Belum ada produk di Wishlist Anda
          </h2>
          <Link
            href="/catalog"
            className="inline-block rounded-full bg-[#1A1816] px-6 py-3 text-xs font-bold text-[#FAF8F5]"
          >
            Jelajahi 72+ Produk
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
