'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, MapPin } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { OrderDTO } from '@/types/ecommerce';

export default function OrdersListPage() {
  const { formatPrice } = useEcommerce();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orders', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { orders?: OrderDTO[] }) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) => {
    if (filter === 'ALL') return true;
    if (filter === 'PENDING') return o.paymentStatus === 'PENDING';
    return o.paymentStatus === 'PAID' && o.orderStatus === filter;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E0D6] pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            L&apos;ÉCLAT Client Concierge
          </p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1A1816]">
            Riwayat Pesanan &amp; Pelacakan
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          {[
            { id: 'ALL', label: 'Semua' },
            { id: 'PENDING', label: 'Belum Dibayar' },
            { id: 'PACKING', label: 'Dikemas' },
            { id: 'IN_TRANSIT', label: 'Dalam Pengiriman' },
            { id: 'DELIVERED', label: 'Selesai' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 transition ${
                filter === f.id
                  ? 'bg-[#1A1816] text-[#FAF8F5]'
                  : 'bg-white text-[#1A1816] border border-[#E6E0D6]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-[#6E675F]">Memuat pesanan Anda...</div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-[28px] bg-white p-14 text-center border border-[#E6E0D6] space-y-3">
          <BrandIcon name="tracking/package-box" size={28} />
          <p className="font-serif text-2xl text-[#1A1816]">Belum ada pesanan pada kategori ini</p>
          <Link
            href="/catalog"
            className="inline-block rounded-full bg-[#1A1816] px-6 py-2.5 text-xs font-bold text-[#FAF8F5]"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((ord) => (
            <div
              key={ord.id}
              className="rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FAF8F5] pb-3 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-bold text-sm text-[#1A1816]">{ord.orderNumber}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      ord.paymentStatus === 'PAID'
                        ? 'bg-[#ECF4EF] text-[#265C3E]'
                        : 'bg-[#FDF4E7] text-[#A35C14]'
                    }`}
                  >
                    {ord.paymentStatus}
                  </span>
                  <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[10px] font-bold text-[#1A1816] border border-[#E6E0D6]">
                    {ord.orderStatus}
                  </span>
                </div>
                <span className="text-[#6E675F]">
                  {new Date(ord.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 text-xs">
                  {ord.items.map((item) => (
                    <p key={item.id} className="text-[#1A1816]">
                      <strong>{item.quantity}×</strong> {item.brandName} — {item.productName} (
                      {item.sizeLabel})
                    </p>
                  ))}
                  <p className="text-[11px] text-[#6E675F]">
                    Tujuan: {ord.address.recipientName} • {ord.address.city}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="mr-2 text-right">
                    <p className="text-[10px] text-[#6E675F]">Total Pembelian</p>
                    <p className="text-sm font-bold text-[#1A1816]">
                      {formatPrice(ord.totalAmount)}
                    </p>
                  </div>

                  {ord.paymentStatus === 'PAID' && (
                    <Link
                      href={`/orders/${ord.orderNumber}/track`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1816] px-4 py-2.5 text-xs font-bold text-[#C5A059] hover:bg-[#2C2824]"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Lacak Peta Truk</span>
                    </Link>
                  )}

                  <Link
                    href={`/orders/${ord.orderNumber}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] px-4 py-2.5 text-xs font-bold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>{ord.paymentStatus === 'PENDING' ? 'Bayar Sekarang' : 'Invoice & Ulasan'}</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
