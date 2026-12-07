'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Minus, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';

export function CartSlideOverDrawer() {
  const pathname = usePathname();
  const {
    cartItems,
    cartCount,
    cartSubtotalIdr,
    storeSettings,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateCartQty,
    formatPrice,
  } = useEcommerce();

  if (!isCartDrawerOpen || pathname.startsWith('/admin')) return null;

  const vipGoal = storeSettings?.vipFreeShippingMin ?? 5000000;
  const remaining = Math.max(0, vipGoal - cartSubtotalIdr);
  const progressPct = Math.min(100, Math.round((cartSubtotalIdr / vipGoal) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div
        onClick={() => setIsCartDrawerOpen(false)}
        className="fixed inset-0 bg-[#1A1816]/45 backdrop-blur-[2px]"
      />
      <aside
        aria-label="Slide-over Tas Belanja"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl border-l border-[#E6E0D6]"
      >
        <div className="flex items-center justify-between border-b border-[#E6E0D6] bg-white px-6 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5A059]">
              L&apos;ÉCLAT Atelier Bag
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
              Tas Belanja ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(false)}
            aria-label="Tutup tas belanja"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E0D6] text-[#1A1816] hover:border-[#C5A059]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Champagne Gold VIP Benefit Progress Bar */}
        <div className="border-b border-[#E6E0D6] bg-white/80 px-6 py-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1816]">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
              {remaining === 0
                ? 'Gratis White-Glove Courier + 2 Deluxe Samples Aktif!'
                : `Tambah ${formatPrice(remaining)} lagi untuk White-Glove VIP`}
            </span>
            <span className="tabular-nums text-[11px] font-bold text-[#C5A059]">
              {progressPct}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6E0D6]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B89045] to-[#DFC078] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center border border-[#E6E0D6]">
              <p className="font-serif text-xl text-[#1A1816]">Tas belanja Anda masih kosong</p>
              <p className="mt-1 text-xs text-[#6E675F]">
                Tambahkan kreasi haute skincare untuk menikmati pengemasan sutra emas SCBD.
              </p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 rounded-2xl bg-white p-3.5 border border-[#E6E0D6]"
              >
                <Link
                  href={`/product/${item.productSlug}`}
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FAF8F5] border border-[#E6E0D6]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                    {item.brandName}
                  </p>
                  <p className="truncate font-serif text-base font-semibold text-[#1A1816]">
                    {item.productName}
                  </p>
                  <p className="text-[11px] text-[#6E675F]">{item.sizeLabel}</p>
                  {item.engravingText && (
                    <span className="mt-1 inline-block rounded-full bg-[#1A1816] px-2.5 py-0.5 text-[10px] font-semibold text-[#C5A059]">
                      ✦ Ukiran: {item.engravingText}
                    </span>
                  )}
                  <div className="mt-2 flex items-center justify-between">
                    <span className="tabular-nums text-xs font-bold text-[#1A1816]">
                      {formatPrice(item.priceIdr * item.quantity)}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F5] px-2.5 py-1 border border-[#E6E0D6]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.variantId, item.quantity - 1)}
                          aria-label="Kurangi"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="tabular-nums text-[11px] font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.stockAvailable}
                          onClick={() => updateCartQty(item.variantId, item.quantity + 1)}
                          aria-label="Tambah"
                          className="disabled:opacity-30"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.variantId, 0)}
                        aria-label="Hapus"
                        className="text-[#6E675F] hover:text-[#8E2323]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#E6E0D6] bg-white p-6 space-y-3">
          <div className="flex items-center justify-between text-sm font-bold text-[#1A1816]">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatPrice(cartSubtotalIdr)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/cart"
              onClick={() => setIsCartDrawerOpen(false)}
              className="flex items-center justify-center rounded-full border border-[#1A1816] py-3 text-xs font-bold text-[#1A1816] hover:bg-[#FAF8F5]"
            >
              Pilih Sampel &amp; Voucher
            </Link>
            <Link
              href="/checkout"
              onClick={() => setIsCartDrawerOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1A1816] py-3 text-xs font-bold text-[#C5A059] hover:bg-[#2C2824]"
            >
              <span>Checkout</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
