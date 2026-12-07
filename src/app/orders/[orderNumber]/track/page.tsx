'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, FileText, Play } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';
import { SCBD_ATELIER_HQ } from '@/data/seed-data';
import type { OrderDTO, OrderStatus } from '@/types/ecommerce';

const LeafletTruckMap = dynamic(
  () => import('@/components/tracking/LeafletTruckMap'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[440px] w-full items-center justify-center rounded-[26px] bg-[#F4F0EA] animate-pulse border border-[#E6E0D6] text-xs font-semibold text-[#6E675F]">
        Memuat Peta Interaktif CartoDB Positron &amp; Posisi Kurir SCBD...
      </div>
    ),
  }
);

const STAGES: { code: OrderStatus; label: string }[] = [
  { code: 'PACKING', label: 'Dikemas SCBD' },
  { code: 'PICKED_UP', label: 'Diambil Kurir' },
  { code: 'IN_TRANSIT', label: 'Dalam Perjalanan' },
  { code: 'OUT_FOR_DELIVERY', label: 'Menuju Alamat' },
  { code: 'DELIVERED', label: 'Tiba di Tujuan' },
];

export default function LiveOrderTrackingPage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = params.orderNumber;
  const { refreshNotifications, showToast } = useEcommerce();

  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState(false);

  const loadOrder = useCallback(async () => {
    const res = await fetch(`/api/orders/${orderNumber}/track`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { order: OrderDTO };
      setOrder(data.order);
    }
    setLoading(false);
  }, [orderNumber]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleSimulateNextStage = async () => {
    if (!order || order.orderStatus === 'DELIVERED') return;
    setAdvancing(true);
    const res = await fetch(`/api/orders/${order.orderNumber}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    setAdvancing(false);
    if (res.ok) {
      const data = (await res.json()) as { order: OrderDTO };
      setOrder(data.order);
      await refreshNotifications();
      showToast(`Status kurir diperbarui ke tahap: ${data.order.orderStatus}`);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs text-[#6E675F]">
        Memuat telemetri pengiriman pesanan {orderNumber}...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="font-serif text-3xl text-[#1A1816]">Pesanan Tidak Ditemukan</p>
        <Link href="/orders" className="mt-4 inline-block underline text-xs font-bold">
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const currentIdx = STAGES.findIndex((s) => s.code === order.orderStatus);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6E675F] hover:text-[#1A1816]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Riwayat Pesanan
          </Link>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
            Live Delivery Tracking • {order.orderNumber}
          </h1>
          <p className="text-xs text-[#6E675F]">
            Resi: <strong className="text-[#1A1816]">{order.trackingNumber}</strong> • Ekspedisi:{' '}
            {order.courierName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Portfolio Simulation Control (PRD Section 5.5) */}
          {order.paymentStatus === 'PAID' && order.orderStatus !== 'DELIVERED' && (
            <button
              type="button"
              disabled={advancing}
              onClick={handleSimulateNextStage}
              className="inline-flex items-center gap-2 rounded-full bg-[#1A1816] px-5 py-3 text-xs font-bold text-[#C5A059] shadow-md border border-[#C5A059]/50 transition hover:bg-[#2C2824] disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 fill-[#C5A059]" />
              <span>
                {advancing
                  ? 'Menggerakkan Kurir...'
                  : 'Simulasikan Tahap Pengiriman Berikutnya'}
              </span>
            </button>
          )}

          <Link
            href={`/orders/${order.orderNumber}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-3 text-xs font-bold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
          >
            <FileText className="h-3.5 w-3.5 text-[#C5A059]" />
            <span>Digital Invoice &amp; Ulasan</span>
          </Link>
        </div>
      </div>

      {/* 5-Stage Progress Stepper */}
      <div className="rounded-[24px] bg-white p-5 border border-[#E6E0D6]">
        <div className="grid grid-cols-5 gap-2">
          {STAGES.map((stage, idx) => {
            const done = idx <= currentIdx;
            const current = idx === currentIdx;
            return (
              <div key={stage.code} className="flex flex-col items-center text-center">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold border transition ${
                    current
                      ? 'bg-[#1A1816] text-[#C5A059] border-[#C5A059] ring-4 ring-[#C5A059]/20'
                      : done
                        ? 'bg-[#265C3E] text-white border-[#265C3E]'
                        : 'bg-[#FAF8F5] text-[#6E675F] border-[#E6E0D6]'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                </div>
                <span
                  className={`mt-2 text-[10px] sm:text-xs ${
                    current ? 'font-bold text-[#1A1816]' : 'text-[#6E675F]'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Map + Timeline Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <LeafletTruckMap
            destinationLat={order.address.latitude}
            destinationLng={order.address.longitude}
            destinationLabel={`${order.address.recipientName} — ${order.address.fullAddress}, ${order.address.city}`}
            orderStatus={order.orderStatus}
          />

          {/* Origin & Destination Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-start gap-3 rounded-2xl bg-white p-4 border border-[#E6E0D6]">
              <BrandIcon name="tracking/scbd-atelier" size={22} />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                  Titik Keberangkatan (Origin)
                </p>
                <p className="mt-0.5 font-bold text-[#1A1816]">{SCBD_ATELIER_HQ.shortName}</p>
                <p className="text-[11px] text-[#6E675F]">
                  Treasury Tower Lt. 28, SCBD Lot 28
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-white p-4 border border-[#E6E0D6]">
              <BrandIcon name="tracking/destination-pin" size={22} />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                  Alamat Penerima (Destination)
                </p>
                <p className="mt-0.5 font-bold text-[#1A1816]">
                  {order.address.recipientName} ({order.address.label})
                </p>
                <p className="text-[11px] text-[#6E675F]">
                  {order.address.fullAddress}, {order.address.city}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Tracking Log Timeline */}
        <div className="lg:col-span-5 rounded-[26px] bg-white p-6 border border-[#E6E0D6] space-y-4">
          <div className="flex items-center gap-2.5 border-b border-[#E6E0D6] pb-3.5">
            <BrandIcon name="tracking/package-box" size={20} />
            <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
              Log Riwayat Pengantaran
            </h2>
          </div>

          <ol className="relative border-l-2 border-[#C5A059]/45 ml-3 space-y-5">
            {[...order.trackingLogs].reverse().map((log, idx) => (
              <li key={log.id} className="ml-5">
                <span
                  className={`absolute -left-[9px] flex h-4 w-4 items-center justify-center rounded-full ${
                    idx === 0
                      ? 'bg-[#C5A059] ring-4 ring-[#C5A059]/25'
                      : 'bg-[#1A1816]'
                  }`}
                />
                <div className="rounded-2xl bg-[#FAF8F5] p-3.5 border border-[#E6E0D6] text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1A1816]">{log.title}</span>
                    <span className="text-[10px] font-semibold text-[#C5A059]">
                      {new Date(log.timestamp).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      WIB
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#6E675F]">{log.message}</p>
                  <p className="mt-1.5 text-[11px] font-semibold text-[#1A1816]">
                    📍 {log.locationName}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {order.orderStatus === 'DELIVERED' && (
            <Link
              href={`/orders/${order.orderNumber}`}
              className="block w-full rounded-full bg-[#265C3E] py-3 text-center text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:opacity-95"
            >
              Pesanan Diterima — Beri Ulasan Produk →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
