'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Minus, Plus, Sparkles, Trash2 } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { DeluxeSampleDTO } from '@/types/ecommerce';

export default function CartPage() {
  const router = useRouter();
  const { cartItems, updateCartQty, formatPrice, storeSettings, showToast } = useEcommerce();

  const [samplesPool, setSamplesPool] = useState<DeluxeSampleDTO[]>([]);
  const [voucherInput, setVoucherInput] = useState('');
  const [availableVouchers, setAvailableVouchers] = useState<{ code: string; targetEmail?: string | null }[]>([]);
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  const [selectedSamples, setSelectedSamples] = useState<string[]>([]);
  const [giftWrap, setGiftWrap] = useState(true);
  const [giftNote, setGiftNote] = useState('');

  const subtotal = cartItems.reduce((s, item) => s + item.priceIdr * item.quantity, 0);

  useEffect(() => {
    fetch('/api/samples?active=true', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { samples?: DeluxeSampleDTO[] }) => {
        const list = d.samples ?? [];
        setSamplesPool(list);
        setSelectedSamples((prev) => {
          if (prev.length > 0) return prev;
          return list.slice(0, 2).map((s) => `${s.brand} — ${s.name} (${s.sizeLabel})`);
        });
      })
      .catch(() => {});

    fetch('/api/vouchers', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { vouchers?: { code: string; isActive: boolean; targetEmail?: string | null }[] }) => {
        setAvailableVouchers((d.vouchers ?? []).filter((v) => v.isActive && !v.targetEmail));
      })
      .catch(() => {});

    try {
      const savedPrefs = sessionStorage.getItem('leclat_checkout_prefs');
      if (savedPrefs) {
        const parsed = JSON.parse(savedPrefs);
        if (parsed.voucherCode) setVoucherInput(parsed.voucherCode);
        if (typeof parsed.giftWrap === 'boolean') setGiftWrap(parsed.giftWrap);
        if (parsed.giftNote) setGiftNote(parsed.giftNote);
        if (Array.isArray(parsed.selectedSamples) && parsed.selectedSamples.length > 0) {
          setSelectedSamples(parsed.selectedSamples);
        }
      }
    } catch {}
  }, []);

  const handleApplyVoucher = async (codeToTest?: string) => {
    const code = (codeToTest ?? voucherInput).trim().toUpperCase();
    if (!code) return;
    setVoucherInput(code);
    setVoucherError(null);

    const res = await fetch('/api/vouchers/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal }),
    });
    const data = (await res.json()) as {
      voucher?: { code: string };
      discountAmount?: number;
      error?: string;
    };
    if (!res.ok) {
      setAppliedVoucher(null);
      setVoucherError(data.error ?? 'Kode voucher tidak berlaku.');
      return;
    }
    setAppliedVoucher({
      code: data.voucher!.code,
      discountAmount: data.discountAmount ?? 0,
    });
    showToast(`Voucher ${data.voucher!.code} berhasil diterapkan!`);
  };

  const toggleSample = (label: string) => {
    setSelectedSamples((prev) => {
      if (prev.includes(label)) return prev.filter((x) => x !== label);
      if (prev.length >= 2) return [prev[1], label];
      return [...prev, label];
    });
  };

  const proceedToCheckout = () => {
    try {
      sessionStorage.setItem(
        'leclat_checkout_prefs',
        JSON.stringify({
          voucherCode: appliedVoucher?.code ?? '',
          discountAmount: appliedVoucher?.discountAmount ?? 0,
          giftWrap,
          giftNote,
          selectedSamples,
        })
      );
    } catch {}
    router.push('/checkout');
  };

  const discount = appliedVoucher?.discountAmount ?? 0;
  const insuranceRate = storeSettings?.insuranceRate ?? 0.002;
  const mandatoryInsurance = Math.round(subtotal * insuranceRate);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#E6E0D6] pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          L&apos;ÉCLAT Shopping Bag
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1A1816]">
          Tas Belanja Anda
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="mt-10 rounded-[28px] bg-white p-14 text-center border border-[#E6E0D6] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF8F5]">
            <BrandIcon name="storefront/luxury-bag" size={26} />
          </div>
          <h2 className="font-serif text-3xl text-[#1A1816]">
            Tas belanja Anda masih kosong
          </h2>
          <p className="mx-auto max-w-md text-xs text-[#6E675F]">
            Jelajahi 72+ produk mewah resmi BPOM dari La Mer, La Prairie, Dior Prestige, Augustinus Bader, dan lainnya.
          </p>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 rounded-full bg-[#1A1816] px-7 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#FAF8F5]"
          >
            <span>Mulai Belanja</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3.5">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-[24px] bg-white p-4 border border-[#E6E0D6]"
                >
                  <Link
                    href={`/product/${item.productSlug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#FAF8F5] border border-[#E6E0D6]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C5A059]">
                      {item.brandName}
                    </p>
                    <Link
                      href={`/product/${item.productSlug}`}
                      className="font-serif text-xl font-semibold text-[#1A1816] hover:text-[#C5A059]"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs text-[#6E675F]">
                      Varian: <strong>{item.sizeLabel}</strong> • SKU: {item.sku} • Sisa Stok:{' '}
                      {item.stockAvailable}
                    </p>
                    {item.engravingText && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#1A1816] px-3 py-0.5 text-[10px] font-bold text-[#C5A059]">
                        <Sparkles className="h-3 w-3" />
                        Ukiran Emas 3D: {item.engravingText}
                      </span>
                    )}
                    <p className="mt-1 tabular-nums text-sm font-bold text-[#1A1816]">
                      {formatPrice(item.priceIdr * item.quantity)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="inline-flex items-center gap-2.5 rounded-full bg-[#FAF8F5] px-3 py-1.5 border border-[#E6E0D6]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.variantId, item.quantity - 1)}
                        aria-label="Kurangi kuantitas"
                        className="text-[#1A1816]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.stockAvailable}
                        onClick={() => updateCartQty(item.variantId, item.quantity + 1)}
                        aria-label="Tambah kuantitas"
                        className="text-[#1A1816] disabled:opacity-35"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateCartQty(item.variantId, 0)}
                      aria-label="Hapus item"
                      className="p-2 text-[#6E675F] hover:text-[#8E2323]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Dynamic Complimentary Deluxe Samples from /api/samples */}
            <div className="rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandIcon name="storefront/gift-sample" size={20} />
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                      Complimentary Deluxe Samples
                    </h2>
                    <p className="text-xs text-[#6E675F]">
                      Pilih hingga 2 sampel miniatur mewah gratis (dikelola dinamis dari database).
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#F7F1E3] px-3 py-1 text-xs font-bold text-[#C5A059] tabular-nums">
                  {selectedSamples.length} / 2 Dipilih
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {samplesPool.map((smp) => {
                  const fullLabel = `${smp.brand} — ${smp.name} (${smp.sizeLabel})`;
                  const active = selectedSamples.includes(fullLabel);
                  return (
                    <button
                      key={smp.id}
                      type="button"
                      onClick={() => toggleSample(fullLabel)}
                      className={`rounded-2xl p-3.5 text-left text-xs transition border ${
                        active
                          ? 'bg-[#1A1816] text-[#FAF8F5] border-[#C5A059]'
                          : 'bg-[#FAF8F5] text-[#1A1816] border-[#E6E0D6] hover:border-[#C5A059]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                          {smp.brand}
                        </p>
                        <span className="text-[10px] opacity-70">{smp.sizeLabel}</span>
                      </div>
                      <p className="mt-0.5 font-semibold">{smp.name}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Luxury Gift Wrapping & Personal Gift Note */}
            <div className="rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <BrandIcon name="storefront/gift-sample" size={20} />
                  <div>
                    <p className="text-sm font-bold text-[#1A1816]">
                      Luxury Gift Box dengan Pita Sutra Emas (Gratis)
                    </p>
                    <p className="text-xs text-[#6E675F]">
                      Dikemas tangan di L&apos;ÉCLAT Atelier SCBD lengkap dengan kartu ucapan kaligrafi.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="h-4 w-4 accent-[#1A1816]"
                />
              </label>

              {giftWrap && (
                <textarea
                  rows={2}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Tulis pesan kartu ucapan personal Anda di sini (opsional)..."
                  aria-label="Gift note"
                  className="w-full rounded-2xl bg-[#FAF8F5] p-3.5 text-xs text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-[28px] bg-white p-6 border border-[#E6E0D6] space-y-5 lg:sticky lg:top-24">
            <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
              Ringkasan Pesanan
            </h2>

            <div className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1A1816]">
                <BrandIcon name="storefront/voucher" size={16} />
                <span>Kode Voucher &amp; Promo</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder="Misal: LECLAT10"
                  aria-label="Kode promo"
                  className="flex-1 rounded-full bg-white px-3.5 py-2 text-xs font-bold uppercase text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleApplyVoucher()}
                  className="rounded-full bg-[#1A1816] px-4 py-2 text-xs font-bold text-[#FAF8F5]"
                >
                  Pakai
                </button>
              </div>

              {availableVouchers.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {availableVouchers.map((v) => (
                    <button
                      key={v.code}
                      type="button"
                      onClick={() => handleApplyVoucher(v.code)}
                      className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#C5A059] border border-[#C5A059]/50 hover:bg-[#F7F1E3]"
                    >
                      {v.code}
                    </button>
                  ))}
                </div>
              )}

              {voucherError && (
                <p className="text-[11px] font-medium text-[#8E2323]">{voucherError}</p>
              )}
              {appliedVoucher && (
                <p className="text-[11px] font-bold text-[#265C3E]">
                  ✓ Kode {appliedVoucher.code} aktif (-{formatPrice(appliedVoucher.discountAmount)})
                </p>
              )}
            </div>

            <div className="space-y-2.5 text-xs border-t border-[#E6E0D6] pt-4 tabular-nums">
              <div className="flex justify-between text-[#6E675F]">
                <span>Subtotal Produk</span>
                <span className="font-semibold text-[#1A1816]">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6E675F]">
                <span>Asuransi Pengiriman ({(insuranceRate * 100).toFixed(2)}%)</span>
                <span className="font-semibold text-[#1A1816]">
                  {formatPrice(mandatoryInsurance)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#265C3E] font-bold">
                  <span>Diskon Voucher ({appliedVoucher?.code})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E6E0D6] pt-3 text-base font-bold text-[#1A1816]">
                <span>Estimasi Total</span>
                <span>{formatPrice(Math.max(0, subtotal + mandatoryInsurance - discount))}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={proceedToCheckout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1A1816] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F5] transition hover:bg-[#2C2824]"
            >
              <span>Lanjut ke Pengiriman &amp; Pembayaran</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
