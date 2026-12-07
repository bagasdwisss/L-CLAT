'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle2, MapPin, Printer, Star } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';
import { SCBD_ATELIER_HQ } from '@/data/seed-data';
import type { OrderDTO } from '@/types/ecommerce';

export default function OrderDetailInvoicePage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = params.orderNumber;
  const router = useRouter();
  const { formatPrice, refreshCart, refreshNotifications, showToast } = useEcommerce();

  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewRating, setReviewRating] = useState<Record<string, number>>({});
  const [reviewComment, setReviewComment] = useState<Record<string, string>>({});
  const [submittingReview, setSubmittingReview] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const fetchOrder = useCallback(async () => {
    const res = await fetch(`/api/orders/${orderNumber}/track`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { order: OrderDTO };
      setOrder(data.order);
    }
    setLoading(false);
  }, [orderNumber]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleSimulatePay = async () => {
    if (!order) return;
    setPaying(true);
    const res = await fetch(`/api/orders/${order.orderNumber}/pay`, { method: 'POST' });
    setPaying(false);
    if (res.ok) {
      await refreshCart();
      await refreshNotifications();
      showToast('Pembayaran berhasil dikonfirmasi!');
      router.push(`/orders/${order.orderNumber}/track`);
    }
  };

  const handleReviewSubmit = async (productId: string) => {
    if (!order) return;
    const comment = reviewComment[productId] ?? '';
    if (!comment.trim()) {
      showToast('Tuliskan komentar pengalaman Anda terlebih dahulu.');
      return;
    }
    setSubmittingReview(productId);
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber: order.orderNumber,
        productId,
        rating: reviewRating[productId] ?? 5,
        comment,
      }),
    });
    setSubmittingReview(null);
    if (res.ok) {
      showToast('Terima kasih! Ulasan Verified Purchase Anda telah diterbitkan.');
      fetchOrder();
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-[#6E675F]">
        Memuat Digital Invoice {orderNumber}...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-20 text-center">
        <p className="font-serif text-3xl text-[#1A1816]">Invoice Tidak Ditemukan</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      {/* Top Action Controls (Hidden on PDF Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href="/orders" className="text-xs font-bold text-[#6E675F] hover:text-[#1A1816]">
          ← Kembali ke Daftar Pesanan
        </Link>

        <div className="flex flex-wrap gap-2.5">
          {order.paymentStatus === 'PENDING' && (
            <button
              type="button"
              disabled={paying}
              onClick={handleSimulatePay}
              className="rounded-full bg-[#C5A059] px-5 py-2.5 text-xs font-bold text-[#1A1816]"
            >
              {paying ? 'Memproses...' : 'Simulasikan Pembayaran Berhasil'}
            </button>
          )}

          {order.paymentStatus === 'PAID' && (
            <Link
              href={`/orders/${order.orderNumber}/track`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1816] px-5 py-2.5 text-xs font-bold text-[#C5A059]"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Buka Live Map Tracking</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* Boutique Digital Invoice Sheet */}
      <div className="rounded-[28px] bg-white p-8 sm:p-10 shadow-sm border border-[#E6E0D6] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-[#E6E0D6] pb-6">
          <div>
            <BrandLogo variant="horizontal" className="h-10 w-auto" />
            <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-[#6E675F]">
              {SCBD_ATELIER_HQ.name}
            </p>
          </div>

          <div className="sm:text-right text-xs space-y-1">
            <p className="font-serif text-2xl font-semibold text-[#1A1816]">
              OFFICIAL BOUTIQUE INVOICE
            </p>
            <p className="font-bold text-[#C5A059]">{order.orderNumber}</p>
            <p className="text-[#6E675F]">
              Tanggal:{' '}
              {new Date(order.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <p className="font-bold text-[#1A1816]">
              Status: {order.paymentStatus} • {order.orderStatus}
            </p>
          </div>
        </div>

        {/* Recipient & Courier */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
              Ditujukan Kepada
            </p>
            <p className="mt-1 font-bold text-[#1A1816]">{order.address.recipientName}</p>
            <p className="text-[#6E675F]">{order.address.phone}</p>
            <p className="text-[#6E675F]">
              {order.address.fullAddress}, {order.address.city} {order.address.postalCode}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
              Detail Pengiriman &amp; Pembayaran
            </p>
            <p className="mt-1 text-[#1A1816]">
              Kurir: <strong>{order.courierName}</strong>
            </p>
            <p className="text-[#6E675F]">No. Resi: {order.trackingNumber}</p>
            <p className="text-[#6E675F]">Metode: {order.paymentMethod}</p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-t border-b border-[#E6E0D6]">
            <thead>
              <tr className="border-b border-[#E6E0D6] text-[11px] uppercase tracking-wider text-[#6E675F]">
                <th className="py-3">Produk &amp; Varian</th>
                <th className="py-3 text-center">Qty</th>
                <th className="py-3 text-right">Harga Satuan</th>
                <th className="py-3 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FAF8F5]">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3.5">
                    <p className="font-bold text-[#1A1816]">
                      {item.brandName} — {item.productName}
                    </p>
                    <p className="text-[11px] text-[#6E675F]">Ukuran: {item.sizeLabel}</p>
                    {item.engravingText && (
                      <p className="mt-0.5 text-[10px] font-bold text-[#C5A059]">
                        ✦ Bespoke 3D Gold Engraving: {item.engravingText}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 text-center font-semibold">{item.quantity}</td>
                  <td className="py-3.5 text-right">{formatPrice(item.priceAtPurchase)}</td>
                  <td className="py-3.5 text-right font-bold">
                    {formatPrice(item.priceAtPurchase * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Complimentary Samples & Gift Note */}
        {(order.selectedSamples.length > 0 || order.giftNote) && (
          <div className="rounded-2xl bg-[#FAF8F5] p-4 text-xs space-y-1.5 border border-[#E6E0D6]">
            {order.selectedSamples.length > 0 && (
              <p>
                <strong>Sampel Gratis:</strong> {order.selectedSamples.join(' • ')}
              </p>
            )}
            {order.giftNote && (
              <p>
                <strong>Kartu Ucapan Kaligrafi:</strong> &ldquo;{order.giftNote}&rdquo;
              </p>
            )}
          </div>
        )}

        {/* Totals */}
        <div className="ml-auto max-w-xs space-y-2 text-xs">
          <div className="flex justify-between text-[#6E675F]">
            <span>Subtotal Produk</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#6E675F]">
            <span>Ongkos Kirim</span>
            <span>{order.shippingCost === 0 ? 'GRATIS' : formatPrice(order.shippingCost)}</span>
          </div>
          <div className="flex justify-between text-[#6E675F]">
            <span>Asuransi Pengiriman (0.2%)</span>
            <span>{formatPrice(order.insuranceCost)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between font-bold text-[#265C3E]">
              <span>Diskon Voucher ({order.voucherCode})</span>
              <span>-{formatPrice(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[#E6E0D6] pt-2.5 text-base font-bold text-[#1A1816]">
            <span>Total Dibayar</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Verified Purchase Review Section (PRD Section 5.6 — Enabled when DELIVERED) */}
      {order.orderStatus === 'DELIVERED' && (
        <section className="no-print rounded-[28px] bg-white p-8 border border-[#E6E0D6] space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#265C3E]">
              Verified Purchase Review
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1A1816]">
              Berikan Ulasan Pembeli Terverifikasi
            </h2>
          </div>

          {order.items.map((item) => {
            const alreadyReviewed = order.reviewedProductIds?.includes(item.productId);
            const currentRating = reviewRating[item.productId] ?? 5;

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#FAF8F5] p-5 border border-[#E6E0D6] space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm text-[#1A1816]">
                    {item.brandName} — {item.productName} ({item.sizeLabel})
                  </p>
                  {alreadyReviewed && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF4EF] px-3 py-1 font-bold text-[#265C3E]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Ulasan Terkirim
                    </span>
                  )}
                </div>

                {!alreadyReviewed && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[#6E675F] mr-2">Rating:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setReviewRating((prev) => ({ ...prev, [item.productId]: star }))
                          }
                          aria-label={`${star} bintang`}
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= currentRating
                                ? 'fill-[#C5A059] text-[#C5A059]'
                                : 'text-[#E6E0D6]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={2}
                      value={reviewComment[item.productId] ?? ''}
                      onChange={(e) =>
                        setReviewComment((prev) => ({
                          ...prev,
                          [item.productId]: e.target.value,
                        }))
                      }
                      placeholder="Bagikan pengalaman Anda mengenai tekstur, kemasan SCBD, dan hasil pada kulit..."
                      className="w-full rounded-xl bg-white p-3 border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
                    />

                    <button
                      type="button"
                      disabled={submittingReview === item.productId}
                      onClick={() => handleReviewSubmit(item.productId)}
                      className="rounded-full bg-[#1A1816] px-5 py-2 font-bold text-[#FAF8F5]"
                    >
                      {submittingReview === item.productId
                        ? 'Mengirim Ulasan...'
                        : 'Kirim Ulasan Terverifikasi'}
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
