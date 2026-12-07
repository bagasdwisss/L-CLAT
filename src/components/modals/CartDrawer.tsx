'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { COMPLIMENTARY_SAMPLES } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import { formatCurrency } from '@/lib/recommendation-engine';
import { VesselThumbnail } from '@/components/three/VesselThumbnail';

export function CartDrawer() {
  const {
    lang,
    isCartOpen,
    setIsCartOpen,
    cartProducts,
    cartConflicts,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    giftWrap,
    setGiftWrap,
    giftNote,
    setGiftNote,
    selectedSamples,
    toggleSample,
  } = useStore();

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [paymentMethod, setPaymentMethod] = useState<'midtrans' | 'xendit' | 'stripe'>('midtrans');
  const [orderCompleteId, setOrderCompleteId] = useState<string | null>(null);

  useEffect(() => {
    if (isCartOpen) {
      closeBtnRef.current?.focus();
    }
  }, [isCartOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const subtotalIdr = cartProducts.reduce(
    (sum, item) => sum + item.product.priceIdr * item.quantity,
    0
  );
  const subtotalUsd = cartProducts.reduce(
    (sum, item) => sum + item.product.priceUsd * item.quantity,
    0
  );

  const handleCheckout = () => {
    const receipt = `ECL-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderCompleteId(receipt);
    clearCart();
  };

  const handleLoadConflictDemo = () => {
    addToCart('cle-de-peau-retinol-concentrate', false);
    addToCart('chanel-sublimage-aha-essence', true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'id' ? 'Keranjang Belanja L’ÉCLAT' : 'L’ÉCLAT Shopping Bag'}
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-[#F5F4F2] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E2DC] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#141414]" />
            <h2 className="font-serif text-2xl font-semibold text-[#141414]">
              {lang === 'id' ? 'Tas Belanja Maison' : 'Maison Shopping Bag'}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => {
              setOrderCompleteId(null);
              setIsCartOpen(false);
            }}
            aria-label="Close shopping bag"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F4F2] text-[#141414] hover:bg-[#E5E2DC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {orderCompleteId ? (
            <div className="rounded-[28px] bg-white p-8 text-center border border-[#E5E2DC] space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDF5EF] text-[#2E6F40]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B43]">
                {lang === 'id' ? 'Pesanan Dikonfirmasi' : 'Couture Order Confirmed'}
              </p>
              <h3 className="font-serif text-3xl font-medium text-[#141414]">
                {orderCompleteId}
              </h3>
              <p className="text-xs leading-relaxed text-[#6E6A66]">
                {lang === 'id'
                  ? 'Pesanan Anda sedang disiapkan di ruang penyimpanan berpendingin 18°C lengkap dengan kotak sutra alabaster dan 2 sampel mewah pilihan Anda.'
                  : 'Your creations are being prepared in our 18°C climate vault with signature alabaster silk wrapping and your complimentary miniatures.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderCompleteId(null);
                  setIsCartOpen(false);
                }}
                className="rounded-full bg-[#141414] px-6 py-2.5 text-xs font-semibold text-white"
              >
                {lang === 'id' ? 'Kembali Berbelanja' : 'Continue Exploring'}
              </button>
            </div>
          ) : cartProducts.length === 0 ? (
            <div className="rounded-[28px] bg-white p-8 text-center border border-[#E5E2DC] space-y-4">
              <p className="font-serif text-2xl text-[#141414]">
                {lang === 'id' ? 'Tas belanja Anda masih kosong' : 'Your Maison bag is empty'}
              </p>
              <p className="text-xs text-[#6E6A66]">
                {lang === 'id'
                  ? 'Jelajahi katalog atau uji fitur Pemeriksa Bentrok Bahan Aktif (Retinol × AHA) secara langsung.'
                  : 'Explore our luxury creations or test the automatic Ingredient Conflict Checker (Retinol × AHA).'}
              </p>
              <button
                type="button"
                onClick={handleLoadConflictDemo}
                className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F2] px-4 py-2 text-xs font-semibold text-[#141414] border border-[#E5E2DC] hover:border-[#C59B43]"
              >
                <AlertTriangle className="h-3.5 w-3.5 text-[#991B1B]" />
                <span>
                  {lang === 'id'
                    ? 'Simulasikan Uji Konflik Retinol + AHA'
                    : 'Simulate Retinol + AHA Conflict Check'}
                </span>
              </button>
            </div>
          ) : (
            <>
              {/* AUTOMATIC INGREDIENT CONFLICT CHECKER BANNER (PRD Section 5.1) */}
              {cartConflicts.length > 0 && (
                <div
                  role="alert"
                  className="rounded-[24px] bg-[#FEE2E2] p-4 border border-[#991B1B]/30 space-y-2.5"
                >
                  {cartConflicts.map((conflict) => (
                    <div key={conflict.id} className="flex items-start gap-3 text-xs">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#991B1B]" />
                      <div className="space-y-1">
                        <p className="font-bold text-[#991B1B]">{conflict.title[lang]}</p>
                        <p className="text-[#991B1B]/90 leading-relaxed">
                          {conflict.explanation[lang]}
                        </p>
                        <p className="rounded-xl bg-white/80 px-2.5 py-1.5 font-semibold text-[#141414]">
                          {conflict.resolution[lang]}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Cart Items */}
              <div className="space-y-3">
                {cartProducts.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3.5 rounded-[24px] bg-white p-3.5 border border-[#E5E2DC]"
                  >
                    <VesselThumbnail
                      vessel={product.vessel}
                      brandName={product.brandName}
                      compact
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-[#6E6A66]">
                        {product.brandName}
                      </p>
                      <h3 className="truncate font-serif text-lg font-semibold text-[#141414]">
                        {product.name}
                      </h3>
                      <p className="text-xs font-bold text-[#141414]">
                        {formatCurrency(
                          product.priceIdr * quantity,
                          product.priceUsd * quantity,
                          lang
                        )}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F2] px-2 py-0.5 border border-[#E5E2DC]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, -1)}
                            aria-label="Decrease quantity"
                            className="p-1 text-[#141414]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-bold">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, 1)}
                            aria-label="Increase quantity"
                            className="p-1 text-[#141414]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="p-1.5 text-[#6E6A66] hover:text-[#991B1B]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Complimentary Luxury Samples Selector (PRD Section 4.4) */}
              <div className="rounded-[24px] bg-white p-4 border border-[#E5E2DC]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                    <Sparkles className="h-3.5 w-3.5 text-[#C59B43]" />
                    {lang === 'id'
                      ? 'Pilih 2 Sampel Mewah Gratis'
                      : 'Select 2 Complimentary Miniatures'}
                  </span>
                  <span className="text-[11px] font-semibold text-[#6E6A66]">
                    {selectedSamples.length}/2
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  {COMPLIMENTARY_SAMPLES.map((sample) => {
                    const checked = selectedSamples.includes(sample.id);
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => toggleSample(sample.id)}
                        className={`rounded-2xl p-2.5 text-left text-xs transition border ${
                          checked
                            ? 'bg-[#141414] text-white border-[#141414]'
                            : 'bg-[#F5F4F2] text-[#141414] border-[#E5E2DC]'
                        }`}
                      >
                        <p className="text-[10px] font-semibold opacity-75">{sample.brand}</p>
                        <p className="mt-0.5 font-semibold leading-snug line-clamp-1">
                          {sample.name}
                        </p>
                        <p className="mt-0.5 text-[10px] opacity-75">{sample.tag[lang]}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Luxury Gift Wrapping & Personal Note (PRD Section 4.4) */}
              <div className="rounded-[24px] bg-white p-4 border border-[#E5E2DC] space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#141414]">
                    <Gift className="h-4 w-4 text-[#C59B43]" />
                    {lang === 'id'
                      ? 'Kotak Hadiah Sutra Alabaster (Gratis)'
                      : 'Complimentary Alabaster Silk Gift Box'}
                  </span>
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="h-4 w-4 accent-[#141414]"
                  />
                </label>

                {giftWrap && (
                  <textarea
                    rows={2}
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder={
                      lang === 'id'
                        ? 'Tulis pesan kartu ucapan kaligrafi personal (opsional)...'
                        : 'Write a personal calligraphy gift card message (optional)...'
                    }
                    aria-label="Personal gift note"
                    className="w-full rounded-2xl bg-[#F5F4F2] p-3 text-xs text-[#141414] placeholder:text-[#6E6A66] border border-[#E5E2DC] focus:border-[#C59B43] focus:outline-none"
                  />
                )}
              </div>

              {/* Payment Gateway Selection (Midtrans / Xendit / Stripe — PRD 4.4) */}
              <div className="rounded-[24px] bg-white p-4 border border-[#E5E2DC]">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                  <CreditCard className="h-3.5 w-3.5 text-[#C59B43]" />
                  {lang === 'id' ? 'Metode Pembayaran' : 'Payment Gateway'}
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
                  {[
                    { id: 'midtrans' as const, label: 'Midtrans', sub: 'QRIS / VA' },
                    { id: 'xendit' as const, label: 'Xendit', sub: 'ID Bank / Card' },
                    { id: 'stripe' as const, label: 'Stripe', sub: 'Global / ApplePay' },
                  ].map((gw) => (
                    <button
                      key={gw.id}
                      type="button"
                      onClick={() => setPaymentMethod(gw.id)}
                      className={`rounded-2xl p-2.5 text-center border transition ${
                        paymentMethod === gw.id
                          ? 'border-[#141414] bg-[#141414] text-white'
                          : 'border-[#E5E2DC] bg-[#F5F4F2] text-[#141414]'
                      }`}
                    >
                      <p className="font-bold">{gw.label}</p>
                      <p className="text-[10px] opacity-75">{gw.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Checkout Action */}
        {cartProducts.length > 0 && !orderCompleteId && (
          <div className="border-t border-[#E5E2DC] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6E6A66]">
                {lang === 'id' ? 'Total Estimasi (Termasuk Pajak)' : 'Total (Duties & Tax Incl.)'}
              </span>
              <span className="text-xl font-bold text-[#141414]">
                {formatCurrency(subtotalIdr, subtotalUsd, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-full bg-[#141414] py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#262626]"
            >
              {lang === 'id'
                ? `Checkout via ${paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}`
                : `Proceed with ${paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
