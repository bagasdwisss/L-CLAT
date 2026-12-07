'use client';

import React, { useEffect, useState } from 'react';
import { Crown, Gift } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { CustomerCrmDTO } from '@/types/ecommerce';

export default function AdminCustomersCrmPage() {
  const { showToast } = useEcommerce();
  const [customers, setCustomers] = useState<CustomerCrmDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [issuingFor, setIssuingFor] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/customers', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { customers?: CustomerCrmDTO[] }) => {
        setCustomers(d.customers ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleIssueVipVoucher = async (c: CustomerCrmDTO) => {
    setIssuingFor(c.id);
    const first = c.name.split(' ')[0].replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 6);
    const code = `VIP${first}${Math.floor(10 + Math.random() * 89)}`;
    const res = await fetch('/api/vouchers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        discountType: 'PERCENTAGE',
        discountValue: c.tier === 'Privé Noir' ? 20 : 12,
        minPurchase: 2000000,
        maxDiscount: 3500000,
        targetEmail: c.email,
        isActive: true,
        expiresAt: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
      }),
    });
    setIssuingFor(null);
    if (res.ok) {
      showToast(
        `Voucher VIP Personal "${code}" diterbitkan khusus untuk ${c.email} & tercatat di Audit Log!`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Private Clienteling &amp; Lifetime Value
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
          CRM Pelanggan VIP ({customers.length})
        </h1>
      </div>

      <div className="admin-surface overflow-x-auto rounded-[24px] bg-white border border-[#E6E0D6]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="admin-subsurface border-b border-[#E6E0D6] bg-[#FAF8F5] text-[10px] uppercase tracking-wider text-[#6E675F]">
              <th className="px-4 py-3.5">Pelanggan</th>
              <th className="px-4 py-3.5">VIP Tier</th>
              <th className="px-4 py-3.5">Total Belanja (LTV)</th>
              <th className="px-4 py-3.5">Pesanan &amp; AOV</th>
              <th className="px-4 py-3.5 text-right">Clienteling Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E0D6]/40">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-[#6E675F]">
                  Memuat profil pelanggan VIP...
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-bold">{c.name}</p>
                    <p className="text-[11px] text-[#6E675F]">
                      {c.email} {c.phone ? `• ${c.phone}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold ${
                        c.tier === 'Privé Noir'
                          ? 'bg-[#1A1816] text-[#C5A059]'
                          : c.tier === 'Gold'
                            ? 'bg-[#F7F1E3] text-[#A37B35]'
                            : 'bg-[#FAF8F5] text-[#6E675F] border border-[#E6E0D6]'
                      }`}
                    >
                      <Crown className="h-3 w-3" />
                      {c.tier}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold tabular-nums">
                    Rp {c.lifetimeValueIdr.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-[#6E675F]">
                    {c.orderCount} order • AOV Rp {c.aovIdr.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      disabled={issuingFor === c.id}
                      onClick={() => handleIssueVipVoucher(c)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1816] px-4 py-1.5 text-[11px] font-bold text-[#C5A059] hover:bg-[#2C2824]"
                    >
                      <Gift className="h-3.5 w-3.5" />
                      <span>
                        {issuingFor === c.id ? 'Menerbitkan...' : 'Kirim Voucher VIP'}
                      </span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
