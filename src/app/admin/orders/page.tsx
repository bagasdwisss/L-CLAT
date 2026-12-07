'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  PauseCircle,
  PlayCircle,
  Printer,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { OrderDTO, OrderStatus } from '@/types/ecommerce';

const STAGES: OrderStatus[] = [
  'PACKING',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

const WAYPOINT_PRESETS = [
  {
    label: 'SCBD Atelier HQ (Treasury Tower)',
    lat: -6.2254,
    lng: 106.8096,
    status: 'PACKING' as OrderStatus,
  },
  {
    label: 'Hub Cold-Chain Transit Jakarta Selatan',
    lat: -6.2614,
    lng: 106.798,
    status: 'PICKED_UP' as OrderStatus,
  },
  {
    label: 'Kargo Prioritas Bandara Soekarno-Hatta',
    lat: -6.1256,
    lng: 106.6559,
    status: 'IN_TRANSIT' as OrderStatus,
  },
  {
    label: 'Hub Distribusi Cold-Chain Kota Tujuan',
    lat: -6.245,
    lng: 106.79,
    status: 'OUT_FOR_DELIVERY' as OrderStatus,
  },
];

export default function AdminOrdersPage() {
  const { showToast } = useEcommerce();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);
  const [targetStatus, setTargetStatus] = useState<OrderStatus>('IN_TRANSIT');
  const [customLocation, setCustomLocation] = useState('');
  const [customLat, setCustomLat] = useState<number | undefined>(undefined);
  const [customLng, setCustomLng] = useState<number | undefined>(undefined);
  const [customMessage, setCustomMessage] = useState('');
  const [updating, setUpdating] = useState(false);

  // Auto-Pilot Demo Toggle
  const [autoPilotOrder, setAutoPilotOrder] = useState<string | null>(null);

  // Printable A6 Packing Slip & QR Authenticity Label
  const [slipOrder, setSlipOrder] = useState<OrderDTO | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/orders', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { orders: OrderDTO[] };
      setOrders(data.orders ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Auto-Pilot interval: advances active order every 5 seconds until DELIVERED
  useEffect(() => {
    if (!autoPilotOrder) return;
    const timer = setInterval(async () => {
      const ord = orders.find((o) => o.orderNumber === autoPilotOrder);
      if (!ord || ord.orderStatus === 'DELIVERED' || ord.orderStatus === 'CANCELLED') {
        setAutoPilotOrder(null);
        showToast(`Auto-Pilot selesai: ${autoPilotOrder} telah tiba!`);
        return;
      }
      const res = await fetch(`/api/orders/${autoPilotOrder}/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        loadOrders();
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [autoPilotOrder, orders, loadOrders, showToast]);

  const openTrackingEditor = (ord: OrderDTO) => {
    setSelectedOrder(ord);
    const currIdx = STAGES.indexOf(ord.orderStatus);
    const next = STAGES[Math.min(STAGES.length - 1, currIdx + 1)];
    setTargetStatus(next);
    setCustomLocation('');
    setCustomLat(undefined);
    setCustomLng(undefined);
    setCustomMessage('');
  };

  const handleUpdateTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    const res = await fetch(`/api/orders/${selectedOrder.orderNumber}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetStatus,
        customLocation: customLocation || undefined,
        customLat,
        customLng,
        customMessage: customMessage || undefined,
      }),
    });
    setUpdating(false);
    if (res.ok) {
      setSelectedOrder(null);
      showToast(`Posisi kurir ${selectedOrder.orderNumber} diperbarui & tercatat di Audit Log!`);
      loadOrders();
    } else {
      showToast('Gagal memperbarui status kurir.');
    }
  };

  const handleCancelAndRestock = async (ord: OrderDTO) => {
    if (
      !confirm(
        `Batalkan pesanan ${ord.orderNumber}, ubah pembayaran ke REFUNDED, dan kembalikan stok SKU secara atomik?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/orders/${ord.orderNumber}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reason: 'Pembatalan & Refund diproses oleh Admin Atelier SCBD',
      }),
    });
    if (res.ok) {
      showToast(`Pesanan ${ord.orderNumber} dibatalkan & seluruh stok dikembalikan ke Ledger!`);
      loadOrders();
    } else {
      const d = (await res.json()) as { error?: string };
      showToast(d.error ?? 'Gagal membatalkan pesanan.');
    }
  };

  const filtered = orders.filter((o) =>
    statusFilter === 'ALL' ? true : o.orderStatus === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            SCBD Dispatch, Waypoint Picker &amp; Auto-Pilot Control
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
            Manajemen Pesanan &amp; Log Kurir
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-bold">
          {['ALL', ...STAGES, 'CANCELLED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 transition ${
                statusFilter === st
                  ? 'bg-[#1A1816] text-[#C5A059]'
                  : 'admin-surface bg-white border border-[#E6E0D6]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-surface overflow-x-auto rounded-[24px] bg-white border border-[#E6E0D6]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="admin-subsurface border-b border-[#E6E0D6] bg-[#FAF8F5] text-[10px] uppercase tracking-wider text-[#6E675F]">
              <th className="px-4 py-3.5">No. Order &amp; Resi</th>
              <th className="px-4 py-3.5">Pelanggan &amp; Tujuan</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Aksi Operasional</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E0D6]/40">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-[#6E675F]">
                  Memuat daftar pesanan...
                </td>
              </tr>
            ) : (
              filtered.map((ord) => {
                const isAuto = autoPilotOrder === ord.orderNumber;
                return (
                  <tr key={ord.id}>
                    <td className="px-4 py-3.5 font-bold">
                      {ord.orderNumber}
                      <span className="block font-mono text-[10px] font-normal text-[#6E675F]">
                        {ord.trackingNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">{ord.address.recipientName}</p>
                      <p className="text-[11px] text-[#6E675F]">{ord.address.city}</p>
                    </td>
                    <td className="px-4 py-3.5 font-bold tabular-nums">
                      Rp {ord.totalAmount.toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          ord.orderStatus === 'CANCELLED'
                            ? 'bg-[#FCECEC] text-[#8E2323]'
                            : ord.paymentStatus === 'PAID'
                              ? 'bg-[#ECF4EF] text-[#265C3E]'
                              : 'bg-[#FDF4E7] text-[#A35C14]'
                        }`}
                      >
                        {ord.paymentStatus} • {ord.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <Link
                          href={`/orders/${ord.orderNumber}/track`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-bold text-[#1A1816] border border-[#E6E0D6]"
                        >
                          <MapPin className="h-3 w-3 text-[#C5A059]" /> Peta
                        </Link>

                        <button
                          type="button"
                          onClick={() => setSlipOrder(ord)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-bold text-[#1A1816] border border-[#E6E0D6]"
                        >
                          <Printer className="h-3 w-3" /> A6 QR
                        </button>

                        {ord.paymentStatus === 'PAID' &&
                          ord.orderStatus !== 'DELIVERED' &&
                          ord.orderStatus !== 'CANCELLED' && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setAutoPilotOrder(isAuto ? null : ord.orderNumber)
                                }
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                  isAuto
                                    ? 'bg-[#265C3E] text-white'
                                    : 'bg-[#F7F1E3] text-[#A37B35]'
                                }`}
                              >
                                {isAuto ? (
                                  <>
                                    <PauseCircle className="h-3 w-3" /> Stop Auto
                                  </>
                                ) : (
                                  <>
                                    <PlayCircle className="h-3 w-3" /> Auto-Pilot
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => openTrackingEditor(ord)}
                                className="rounded-full bg-[#1A1816] px-3 py-1 text-[11px] font-bold text-[#C5A059]"
                              >
                                Update Kurir
                              </button>
                            </>
                          )}

                        {ord.orderStatus !== 'CANCELLED' && ord.orderStatus !== 'DELIVERED' && (
                          <button
                            type="button"
                            onClick={() => handleCancelAndRestock(ord)}
                            title="Batalkan & Restock Atomik"
                            className="inline-flex items-center gap-1 rounded-full bg-[#FCECEC] px-2.5 py-1 text-[11px] font-bold text-[#8E2323]"
                          >
                            <RotateCcw className="h-3 w-3" /> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Waypoint Hub Picker & Tracking Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-[28px] bg-white p-6 text-[#1A1816] shadow-2xl border border-[#E6E0D6] space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-3">
              <h2 className="font-serif text-2xl font-semibold">
                Update Kurir • {selectedOrder.orderNumber}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-full bg-[#FAF8F5] p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                Visual Waypoint Hub Presets (1-Klik Koordinat GPS)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {WAYPOINT_PRESETS.map((wp) => (
                  <button
                    key={wp.label}
                    type="button"
                    onClick={() => {
                      setCustomLocation(wp.label);
                      setCustomLat(wp.lat);
                      setCustomLng(wp.lng);
                      setTargetStatus(wp.status);
                    }}
                    className="rounded-xl bg-[#FAF8F5] p-2.5 text-left border border-[#E6E0D6] hover:border-[#C5A059]"
                  >
                    <p className="font-bold text-[11px]">{wp.label}</p>
                    <p className="font-mono text-[9px] text-[#6E675F]">
                      {wp.lat}, {wp.lng} • {wp.status}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleUpdateTracking} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Tahap Pengiriman</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value as OrderStatus)}
                  className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 font-bold border border-[#E6E0D6]"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Lokasi Hub / Kurir</label>
                <input
                  type="text"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder="Pilih preset di atas atau ketik manual"
                  className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Pesan Log Kustom</label>
                <textarea
                  rows={2}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Tulis catatan suhu & posisi kurir..."
                  className="w-full rounded-xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]"
                />
              </div>
              <button
                type="submit"
                disabled={updating}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1A1816] py-3 font-bold text-[#C5A059]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{updating ? 'Memperbarui Peta...' : 'Simpan & Gerakkan Truk'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable A6 Packing Slip + QR Authenticity Label */}
      {slipOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 text-[#1A1816] shadow-2xl border-2 border-[#1A1816] space-y-4 text-xs">
            <div className="flex items-start justify-between border-b-2 border-[#1A1816] pb-3">
              <div>
                <p className="font-serif text-2xl font-bold tracking-wider">L&apos;ÉCLAT</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-bold">
                  A6 WHITE-GLOVE PACKING SLIP
                </p>
              </div>
              <div className="text-right font-mono text-[10px]">
                <p className="font-bold">{slipOrder.orderNumber}</p>
                <p>{slipOrder.trackingNumber}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div>
                <p className="font-bold uppercase text-[9px] text-[#6E675F]">Penerima</p>
                <p className="font-bold">{slipOrder.address.recipientName}</p>
                <p>{slipOrder.address.phone}</p>
                <p>{slipOrder.address.fullAddress}, {slipOrder.address.city}</p>
              </div>
              <div className="rounded-xl bg-[#FAF8F5] p-2.5 border border-dashed border-[#C5A059] text-center">
                <p className="font-bold text-[9px] uppercase text-[#C5A059]">
                  QR Authenticity Link
                </p>
                {/* Stylised SVG QR Code Matrix pointing to /verify?code=... */}
                <svg viewBox="0 0 64 64" className="mx-auto my-1.5 h-16 w-16 text-[#1A1816]">
                  <rect x="2" y="2" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="7" y="7" width="8" height="8" fill="currentColor" />
                  <rect x="44" y="2" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="49" y="7" width="8" height="8" fill="currentColor" />
                  <rect x="2" y="44" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="7" y="49" width="8" height="8" fill="currentColor" />
                  <rect x="26" y="6" width="6" height="6" fill="currentColor" />
                  <rect x="34" y="14" width="6" height="6" fill="currentColor" />
                  <rect x="24" y="24" width="16" height="16" fill="#C5A059" />
                  <rect x="44" y="28" width="8" height="8" fill="currentColor" />
                  <rect x="28" y="46" width="8" height="8" fill="currentColor" />
                  <rect x="46" y="46" width="14" height="14" fill="currentColor" />
                </svg>
                <Link
                  href={`/verify?code=${encodeURIComponent(slipOrder.orderNumber)}`}
                  className="font-mono text-[9px] underline text-[#1A1816]"
                >
                  /verify?code={slipOrder.orderNumber}
                </Link>
              </div>
            </div>

            <div className="border-t border-b border-[#E6E0D6] py-2.5 space-y-1.5">
              {slipOrder.items.map((it) => (
                <div key={it.id} className="flex justify-between">
                  <span>
                    <strong>{it.quantity}×</strong> {it.brandName} {it.productName} ({it.sizeLabel})
                    {it.engravingText && (
                      <span className="ml-1 font-bold text-[#C5A059]">
                        [UKIR: {it.engravingText}]
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="no-print flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSlipOrder(null)}
                className="rounded-full border border-[#E6E0D6] px-4 py-2 font-bold"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1816] px-5 py-2 font-bold text-[#C5A059]"
              >
                <Printer className="h-3.5 w-3.5" /> Cetak Label A6
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
