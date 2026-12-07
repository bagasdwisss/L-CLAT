'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Boxes, Plus } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { InventoryBatchDTO, StockMovementDTO } from '@/types/ecommerce';

interface VariantOption {
  id: string;
  productName: string;
  brandName: string;
  sizeLabel: string;
  sku: string;
  stock: number;
}

export default function AdminInventoryPage() {
  const { showToast } = useEcommerce();
  const [batches, setBatches] = useState<InventoryBatchDTO[]>([]);
  const [movements, setMovements] = useState<StockMovementDTO[]>([]);
  const [variants, setVariants] = useState<VariantOption[]>([]);

  const [variantId, setVariantId] = useState('');
  const [batchCode, setBatchCode] = useState('');
  const [manufacturedAt, setManufacturedAt] = useState('2026-10-01');
  const [expiresAt, setExpiresAt] = useState('2029-10-01');
  const [quantity, setQuantity] = useState(10);
  const [vaultLocation, setVaultLocation] = useState('SCBD Cold Vault 18°C Rack A-1');
  const [submitting, setSubmitting] = useState(false);

  const loadAll = useCallback(async () => {
    const res = await fetch('/api/inventory', { cache: 'no-store' });
    if (res.ok) {
      const d = (await res.json()) as {
        batches: InventoryBatchDTO[];
        movements: StockMovementDTO[];
        variants: VariantOption[];
      };
      setBatches(d.batches ?? []);
      setMovements(d.movements ?? []);
      setVariants(d.variants ?? []);
      if (!variantId && d.variants?.[0]) {
        setVariantId(d.variants[0].id);
      }
    }
  }, [variantId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_batch',
        variantId,
        batchCode,
        manufacturedAt,
        expiresAt,
        quantity,
        vaultLocation,
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      setBatchCode('');
      showToast('Batch skincare baru & Stock-In berhasil dicatat ke Ledger!');
      loadAll();
    } else {
      const d = (await res.json()) as { error?: string };
      showToast(d.error ?? 'Gagal menambahkan batch.');
    }
  };

  const expiringSoon = batches.filter((b) => b.daysToExpiry <= 90);
  const lowStock = variants.filter((v) => v.stock <= 5);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Cold-Chain Vault &amp; Shelf-Life Governance
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
          Batch Skincare, Expiry Alert &amp; Stock Ledger
        </h1>
      </div>

      {/* Dual Alert Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="rounded-[22px] bg-[#FCECEC] p-4 border border-[#8E2323]/30 text-[#8E2323] flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Expiry Alert (≤ 90 Hari): {expiringSoon.length} Batch</p>
            <p className="mt-0.5 opacity-90">
              Batch mendekati kadaluarsa ditandai otomatis &amp; disinkronkan ke halaman publik `/verify`.
            </p>
          </div>
        </div>
        <div className="rounded-[22px] bg-[#FDF4E7] p-4 border border-[#A35C14]/30 text-[#A35C14] flex items-start gap-3">
          <Boxes className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Low Stock Alert (≤ 5 Unit): {lowStock.length} SKU</p>
            <p className="mt-0.5 opacity-90">
              Tambahkan Batch Stock-In di bawah ini untuk mengisi ulang stok secara atomik.
            </p>
          </div>
        </div>
      </div>

      {/* Add Batch / Stock-In Form */}
      <form
        onSubmit={handleAddBatch}
        className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4 text-xs"
      >
        <p className="inline-flex items-center gap-1.5 font-bold">
          <Plus className="h-4 w-4 text-[#C5A059]" />
          Catat Batch Produksi Baru &amp; Tambah Stok (STOCK_IN)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select
            value={variantId}
            onChange={(e) => setVariantId(e.target.value)}
            className="rounded-xl bg-[#FAF8F5] px-3 py-2.5 text-[#1A1816] border border-[#E6E0D6]"
          >
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                [{v.sku}] {v.brandName} — {v.productName} ({v.sizeLabel}) • Stok: {v.stock}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={batchCode}
            onChange={(e) => setBatchCode(e.target.value.toUpperCase())}
            placeholder="Kode Batch (mis. LM-2026-B99)"
            className="rounded-xl bg-[#FAF8F5] px-3 py-2.5 font-mono uppercase text-[#1A1816] border border-[#E6E0D6]"
          />
          <input
            type="text"
            value={vaultLocation}
            onChange={(e) => setVaultLocation(e.target.value)}
            placeholder="Lokasi Rak Cold-Vault"
            className="rounded-xl bg-[#FAF8F5] px-3 py-2.5 text-[#1A1816] border border-[#E6E0D6]"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="text-[10px] font-bold text-[#6E675F]">Tgl Produksi</label>
            <input
              type="date"
              required
              value={manufacturedAt}
              onChange={(e) => setManufacturedAt(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 text-[#1A1816] border border-[#E6E0D6]"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-[#6E675F]">Tgl Kadaluarsa</label>
            <input
              type="date"
              required
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 text-[#1A1816] border border-[#E6E0D6]"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-[#6E675F]">Jumlah Masuk (+Unit)</label>
            <input
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 tabular-nums text-[#1A1816] border border-[#E6E0D6]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#1A1816] py-2.5 font-bold text-[#C5A059]"
          >
            {submitting ? 'Mencatat...' : '+ Simpan Batch & Stok'}
          </button>
        </div>
      </form>

      {/* Active Batch Registry */}
      <div className="admin-surface overflow-x-auto rounded-[24px] bg-white border border-[#E6E0D6]">
        <div className="border-b border-[#E6E0D6] px-5 py-3.5">
          <h2 className="font-serif text-2xl font-semibold">
            Registri Batch Produksi &amp; Kadaluarsa ({batches.length})
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="admin-subsurface border-b border-[#E6E0D6] bg-[#FAF8F5] text-[10px] uppercase tracking-wider text-[#6E675F]">
              <th className="px-4 py-3">Kode Batch</th>
              <th className="px-4 py-3">Produk &amp; SKU</th>
              <th className="px-4 py-3">Rak Cold-Vault</th>
              <th className="px-4 py-3">Kadaluarsa</th>
              <th className="px-4 py-3">Sisa Hari</th>
              <th className="px-4 py-3 text-right">Qty</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E0D6]/40">
            {batches.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-mono font-bold text-[#C5A059]">{b.batchCode}</td>
                <td className="px-4 py-3">
                  <p className="font-bold">
                    {b.brandName} — {b.productName}
                  </p>
                  <p className="text-[10px] text-[#6E675F]">
                    {b.sku} • {b.sizeLabel}
                  </p>
                </td>
                <td className="px-4 py-3 text-[#6E675F]">{b.vaultLocation}</td>
                <td className="px-4 py-3 tabular-nums">
                  {new Date(b.expiresAt).toLocaleDateString('id-ID')}
                </td>
                <td className="px-4 py-3 tabular-nums">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      b.daysToExpiry <= 90
                        ? 'bg-[#FCECEC] text-[#8E2323]'
                        : 'bg-[#ECF4EF] text-[#265C3E]'
                    }`}
                  >
                    {b.daysToExpiry} hari
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-bold tabular-nums">{b.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Stock Movement Ledger */}
      <div className="admin-surface overflow-x-auto rounded-[24px] bg-white border border-[#E6E0D6]">
        <div className="border-b border-[#E6E0D6] px-5 py-3.5">
          <h2 className="font-serif text-2xl font-semibold">
            Buku Besar Pergerakan Stok (Stock Movement Ledger)
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="admin-subsurface border-b border-[#E6E0D6] bg-[#FAF8F5] text-[10px] uppercase tracking-wider text-[#6E675F]">
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Tipe</th>
              <th className="px-4 py-3">SKU &amp; Produk</th>
              <th className="px-4 py-3">Mutasi</th>
              <th className="px-4 py-3">Alasan &amp; Aktor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E0D6]/40">
            {movements.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3 text-[11px] text-[#6E675F] tabular-nums">
                  {new Date(m.createdAt).toLocaleString('id-ID')}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[10px] font-bold text-[#1A1816] border border-[#E6E0D6]">
                    {m.type}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="font-mono font-bold">{m.sku}</span> — {m.productName}
                </td>
                <td className="px-4 py-3 font-bold tabular-nums">
                  <span className={m.delta >= 0 ? 'text-[#265C3E]' : 'text-[#8E2323]'}>
                    {m.delta >= 0 ? `+${m.delta}` : m.delta}
                  </span>{' '}
                  <span className="text-[10px] text-[#6E675F]">(Saldo: {m.balanceAfter})</span>
                </td>
                <td className="px-4 py-3 text-[#6E675F]">
                  {m.reason} <span className="font-mono text-[10px]">({m.actorEmail})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
