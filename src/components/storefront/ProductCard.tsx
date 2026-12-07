'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scale, Star } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { ProductDTO } from '@/types/ecommerce';

export function ProductCard({ product }: { product: ProductDTO }) {
  const pathname = usePathname();
  const {
    formatPrice,
    wishlistIds,
    toggleWishlistGuarded,
    addToCartGuarded,
    compareProducts,
    toggleCompareProduct,
  } = useEcommerce();

  const isWished = wishlistIds.includes(product.id);
  const isCompared = compareProducts.some((p) => p.id === product.id);
  const firstAvailableVariant =
    product.variants.find((v) => v.stock > 0) ?? product.variants[0];

  return (
    <article className="group relative flex flex-col justify-between rounded-[24px] bg-white p-3.5 sm:p-4 shadow-[0_6px_24px_rgba(26,24,22,0.04)] border border-[#E6E0D6] transition-all duration-300 hover:border-[#C5A059] hover:shadow-[0_14px_36px_rgba(26,24,22,0.08)]">
      <div>
        <div className="relative overflow-hidden rounded-[18px] bg-[#FAF8F5]">
          <Link href={`/product/${product.slug}`} className="block aspect-[4/4.2] w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.images[0]}
              alt={`${product.brandName} ${product.name}`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1">
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1A1816] backdrop-blur-xs border border-[#E6E0D6]">
              {product.category}
            </span>
            {product.totalStock <= 5 && product.totalStock > 0 && (
              <span className="rounded-full bg-[#FDF4E7] px-2 py-0.5 text-[10px] font-bold text-[#A35C14]">
                Sisa {product.totalStock}
              </span>
            )}
          </div>

          <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() =>
                toggleWishlistGuarded(product.id, pathname || `/product/${product.slug}`)
              }
              aria-label="Simpan ke Wishlist"
              className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-xs border transition ${
                isWished
                  ? 'bg-[#1A1816] border-[#C5A059]'
                  : 'bg-white/90 border-[#E6E0D6] hover:border-[#1A1816]'
              }`}
            >
              <BrandIcon
                name="storefront/wishlist"
                size={15}
                className={isWished ? 'invert' : ''}
              />
            </button>
            <button
              type="button"
              onClick={() => toggleCompareProduct(product)}
              title="Bandingkan Produk"
              aria-label="Bandingkan produk"
              className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-xs border transition ${
                isCompared
                  ? 'bg-[#C5A059] border-[#1A1816] text-[#1A1816]'
                  : 'bg-white/90 border-[#E6E0D6] text-[#6E675F] hover:text-[#1A1816] hover:border-[#C5A059]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-3.5 px-0.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold uppercase tracking-[0.14em] text-[#C5A059] truncate">
              {product.brandName}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#1A1816] shrink-0 tabular-nums">
              <Star className="h-3 w-3 fill-[#C5A059] text-[#C5A059]" />
              {product.ratingAvg}
            </span>
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="mt-1 block font-serif text-lg sm:text-xl font-semibold leading-snug text-[#1A1816] group-hover:text-[#C5A059] transition-colors line-clamp-2"
          >
            {product.name}
          </Link>

          <p className="mt-1 line-clamp-1 text-[11px] text-[#6E675F]">
            {product.heroIngredient}
          </p>
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-[#FAF8F5] flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] text-[#6E675F]">
            {product.variants.length} Ukuran ({product.variants[0]?.sizeLabel})
          </p>
          <p className="tabular-nums text-sm font-bold text-[#1A1816]">
            {formatPrice(product.minPriceIdr)}
          </p>
        </div>

        {firstAvailableVariant && product.totalStock > 0 ? (
          <button
            type="button"
            onClick={() =>
              addToCartGuarded(
                firstAvailableVariant.id,
                1,
                pathname || `/product/${product.slug}`
              )
            }
            aria-label={`Tambah ${product.name} ke keranjang`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1A1816] px-3.5 text-[11px] font-semibold text-[#FAF8F5] transition hover:bg-[#C5A059] hover:text-[#1A1816]"
          >
            <BrandIcon name="storefront/luxury-bag" size={14} className="invert" />
            <span className="hidden sm:inline">+ Tas</span>
          </button>
        ) : (
          <span className="rounded-full bg-[#FCECEC] px-3 py-1 text-[10px] font-bold text-[#8E2323]">
            Stok Habis
          </span>
        )}
      </div>
    </article>
  );
}
