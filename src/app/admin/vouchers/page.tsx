'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { DiscountType, VoucherDTO } from '@/types/ecommerce';

export default function AdminVouchersPage() {
  const { showToast } = useEcommerce();
  const [vouchers, setVouchers] = useState<VoucherDTO[]>([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState(10);
  const [minPurchase, setMinPurchase] = useState(2500000);
  const [maxDiscount, setMaxDiscount] = useState(1500000);
  const [targetEmail, setTargetEmail] = useState('');
  const [expiresAt, setExpiresAt] = useState('2027-12-31');

  const loadVouchers = useCallback(async () => {
    const res = await fetch('/api/vouchers', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { vouchers: VoucherDTO[] };
      setVouchers(data.vouchers ?? []);
    }
  }, []);

  useEffect(() => {
    loadVouchers();
  }, [loadVouchers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/vouchers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        discountType,
        discountValue,
        minPurchase,
        maxDiscount: discountType === 'PERCENTAGE' ? maxDiscount : discountValue,
        targetEmail: targetEmail.trim() || null,
        isActive: true,
        expiresAt: new Date(expiresAt).toISOString(),
      }),
    });
    if (res.ok) {
      setCode('');
      setTargetEmail('');
      showToast('Kode voucher baru berhasil disimpan.');
      loadVouchers();
    }
  };

  const toggleActive = async (v: VoucherDTO) => {
    await fetch('/api/vouchers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...v, isActive: !v.isActive }),
    });
    loadVouchers();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/vouchers?id=${id}`, { method: 'DELETE' });
    showToast('Voucher dihapus.');
    loadVouchers();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Atelier Promotions
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
          Manajemen Kode Voucher &amp; Promo
        </h1>
      </div>

      {/* Create Voucher Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4 text-xs"
      >
        <p className="inline-flex items-center gap-1.5 font-bold text-[#1A1816]">
          <Plus className="h-4 w-4 text-[#C5A059]" />
          Buat Kode Promo Baru
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="KODE (misal: ROYAL20)"
            className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 font-bold uppercase border border-[#E6E0D6]"
          />
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as DiscountType)}
            className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
          >
            <option value="PERCENTAGE">Persentase (%)</option>
            <option value="FIXED">Nominal Tetap (IDR)</option>
          </select>
          <input
            type="number"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
            placeholder="Nilai Diskon"
            className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
          />
          <input
            type="number"
            required
            value={minPurchase}
            onChange={(e) => setMinPurchase(Number(e.target.value))}
            placeholder="Min. Belanja"
            className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
          />
          <input
            type="date"
            required
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
          />
          <input
            type="email"
            value={targetEmail}
            onChange={(e) => setTargetEmail(e.target.value)}
            placeholder="Email VIP (Opsional)"
            className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[#1A1816] border border-[#E6E0D6]"
          />
          <button
            type="submit"
            className="rounded-full bg-[#1A1816] px-4 py-2.5 font-bold text-[#C5A059]"
          >
            Simpan Voucher
          </button>
        </div>
      </form>

      {/* Voucher List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {vouchers.map((v) => (
          <div
            key={v.id}
            className="flex flex-col justify-between rounded-[24px] bg-white p-5 border border-[#E6E0D6] text-xs space-y-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-[#1A1816]">
                  {v.code}
                </span>
                <button
                  type="button"
                  onClick={() => toggleActive(v)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    v.isActive
                      ? 'bg-[#ECF4EF] text-[#265C3E]'
                      : 'bg-[#FCECEC] text-[#8E2323]'
                  }`}
                >
                  {v.isActive ? 'AKTIF' : 'NONAKTIF'}
                </button>
              </div>
              <p className="mt-2 font-bold text-[#C5A059]">
                {v.discountType === 'PERCENTAGE'
                  ? `Potongan ${v.discountValue}%`
                  : `Potongan Rp ${v.discountValue.toLocaleString('id-ID')}`}
              </p>
              <p className="mt-1 text-[#6E675F]">
                Min. Belanja: Rp {v.minPurchase.toLocaleString('id-ID')}
              </p>
              {v.targetEmail && (
                <p className="mt-1 font-mono text-[10px] font-bold text-[#265C3E]">
                  Khusus VIP: {v.targetEmail}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#FAF8F5] pt-2.5">
              <span className="text-[11px] text-[#6E675F]">
                Berlaku s/d {new Date(v.expiresAt).toLocaleDateString('id-ID')}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(v.id)}
                aria-label="Hapus voucher"
                className="text-[#8E2323] hover:opacity-75"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
