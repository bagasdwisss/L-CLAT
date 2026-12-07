'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Send, X } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { OrderDTO, OrderStatus } from '@/types/ecommerce';

const STAGES: OrderStatus[] = [
  'PACKING',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export default function AdminOrdersPage() {
  const { showToast } = useEcommerce();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);
  const [targetStatus, setTargetStatus] = useState<OrderStatus>('IN_TRANSIT');
  const [customLocation, setCustomLocation] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [updating, setUpdating] = useState(false);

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

  const openTrackingEditor = (ord: OrderDTO) => {
    setSelectedOrder(ord);
    const currIdx = STAGES.indexOf(ord.orderStatus);
    const next = STAGES[Math.min(STAGES.length - 1, currIdx + 1)];
    setTargetStatus(next);
    setCustomLocation('');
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
        customMessage: customMessage || undefined,
      }),
    });
    setUpdating(false);
    if (res.ok) {
      setSelectedOrder(null);
      showToast(`Posisi kurir pesanan ${selectedOrder.orderNumber} diperbarui!`);
      loadOrders();
    } else {
      showToast('Gagal memperbarui status kurir.');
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
            SCBD Dispatch &amp; Courier Control
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
            Manajemen Pesanan &amp; Log Kurir
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-bold">
          {['ALL', ...STAGES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 transition ${
                statusFilter === st
                  ? 'bg-[#1A1816] text-[#C5A059]'
                  : 'bg-white text-[#1A1816] border border-[#E6E0D6]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-[24px] bg-white border border-[#E6E0D6]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E6E0D6] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#6E675F]">
              <th className="px-4 py-3.5">No. Order</th>
              <th className="px-4 py-3.5">Pelanggan &amp; Tujuan</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Pembayaran</th>
              <th className="px-4 py-3.5">Status Kurir</th>
              <th className="px-4 py-3.5 text-right">Kontrol Tracking</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FAF8F5]">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-[#6E675F]">
                  Memuat daftar pesanan...
                </td>
              </tr>
            ) : (
              filtered.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FAF8F5]/60">
                  <td className="px-4 py-3.5 font-bold text-[#1A1816]">
                    {ord.orderNumber}
                    <span className="block font-mono text-[10px] font-normal text-[#6E675F]">
                      {ord.trackingNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#1A1816]">
                      {ord.address.recipientName}
                    </p>
                    <p className="text-[11px] text-[#6E675F]">{ord.address.city}</p>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#1A1816]">
                    Rp {ord.totalAmount.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        ord.paymentStatus === 'PAID'
                          ? 'bg-[#ECF4EF] text-[#265C3E]'
                          : 'bg-[#FDF4E7] text-[#A35C14]'
                      }`}
                    >
                      {ord.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#1A1816]">
                    {ord.orderStatus}
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2">
                    <Link
                      href={`/orders/${ord.orderNumber}/track`}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-3 py-1.5 text-[11px] font-bold text-[#1A1816] border border-[#E6E0D6]"
                    >
                      <MapPin className="h-3 w-3 text-[#C5A059]" />
                      <span>Peta</span>
                    </Link>

                    {ord.paymentStatus === 'PAID' && (
                      <button
                        type="button"
                        onClick={() => openTrackingEditor(ord)}
                        className="rounded-full bg-[#1A1816] px-3.5 py-1.5 text-[11px] font-bold text-[#C5A059]"
                      >
                        Update Kurir
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Dynamic Courier Tracking Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl border border-[#E6E0D6] space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-3">
              <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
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

            <form onSubmit={handleUpdateTracking} className="space-y-3.5">
              <div>
                <label className="block font-bold mb-1">Tahap Pengiriman Berikutnya</label>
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
                <label className="block font-bold mb-1">
                  Lokasi Hub / Kurir (Opsional — Otomatis jika dikosongkan)
                </label>
                <input
                  type="text"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder="Misal: Hub Cold-Chain Pasteur Bandung"
                  className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">
                  Pesan Log Kustom (Opsional — Template PRD jika dikosongkan)
                </label>
                <textarea
                  rows={2}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Tulis pesan update pengiriman untuk pembeli..."
                  className="w-full rounded-xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]"
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1A1816] py-3 font-bold text-[#C5A059]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {updating
                    ? 'Memperbarui Posisi Peta...'
                    : 'Simpan Log & Gerakkan Truk di Peta'}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
