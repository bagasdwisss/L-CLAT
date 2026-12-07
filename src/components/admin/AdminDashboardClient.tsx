'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, Printer, TrendingUp } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { AdminChartsClient } from '@/components/admin/AdminChartsClient';
import type { AdminAnalyticsDTO } from '@/types/ecommerce';

const RANGES = [
  { id: 'today' as const, label: 'Hari Ini' },
  { id: '7d' as const, label: '7 Hari' },
  { id: '30d' as const, label: '30 Hari' },
  { id: 'all' as const, label: 'Semua' },
];

export function AdminDashboardClient({
  initialData,
}: {
  initialData: AdminAnalyticsDTO;
}) {
  const [data, setData] = useState<AdminAnalyticsDTO>(initialData);
  const [range, setRange] = useState<'today' | '7d' | '30d' | 'all'>('all');
  const [loading, setLoading] = useState(false);

  const handleRangeChange = async (next: 'today' | '7d' | '30d' | 'all') => {
    setRange(next);
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?range=${next}`, { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as { analytics: AdminAnalyticsDTO };
        setData(json.analytics);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Range', range],
      ['Gross Revenue (IDR)', String(data.totalRevenue)],
      ['Net Revenue (IDR)', String(data.netRevenue)],
      ['Average Order Value (IDR)', String(data.averageOrderValue)],
      ['Total Orders', String(data.totalOrders)],
      ['Orders Need Dispatch', String(data.ordersNeedDispatch)],
      ['Expiring Batches (<= 90d)', String(data.expiringBatchesCount)],
      ['Low Stock SKUs (<= 5)', String(data.lowStockVariants.length)],
      [],
      ['Top Product', 'Brand', 'Units Sold', 'Revenue (IDR)'],
      ...data.topProducts.map((p) => [
        p.productName,
        p.brandName,
        String(p.unitsSold),
        String(p.revenue),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leclat-executive-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    {
      label: 'Total Pendapatan (GMV)',
      value: `Rp ${data.totalRevenue.toLocaleString('id-ID')}`,
      sub: `Net: Rp ${data.netRevenue.toLocaleString('id-ID')} • Disc: Rp ${data.totalDiscountGiven.toLocaleString('id-ID')}`,
      badge: `+${data.revenueGrowthPct}%`,
      icon: 'admin/analytics' as const,
    },
    {
      label: 'Average Order Value (AOV)',
      value: `Rp ${data.averageOrderValue.toLocaleString('id-ID')}`,
      sub: `${data.totalOrders} total pesanan (${data.ordersNeedDispatch} perlu dispatch)`,
      badge: 'Luxury AOV',
      icon: 'admin/orders' as const,
    },
    {
      label: 'Katalog & SKU Aktif',
      value: `${data.activeProductsCount} Produk`,
      sub: `${data.totalSkusCount} SKU • ${data.totalCustomersCount} Pelanggan VIP`,
      badge: '100% Live',
      icon: 'admin/inventory' as const,
    },
    {
      label: 'Peringatan Stok & Batch',
      value: `${data.lowStockVariants.length} Low / ${data.expiringBatchesCount} Exp`,
      sub: 'Stok ≤ 5 unit & batch kadaluarsa ≤ 90 hari',
      badge: data.expiringBatchesCount > 0 ? 'Perlu Cek' : 'Aman',
      icon: 'admin/low-stock' as const,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            L&apos;ÉCLAT Atelier Operations v4.0 • SCBD HQ
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
            Executive Analytics Dashboard
          </h1>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="admin-surface inline-flex rounded-full bg-white p-1 border border-[#E6E0D6] text-xs font-bold">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRangeChange(r.id)}
                className={`rounded-full px-3.5 py-1.5 transition ${
                  range === r.id
                    ? 'bg-[#1A1816] text-[#C5A059]'
                    : 'text-[#6E675F] hover:text-[#1A1816]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="admin-surface inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold border border-[#E6E0D6] hover:border-[#C5A059]"
          >
            <Download className="h-3.5 w-3.5 text-[#C5A059]" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="admin-surface inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold border border-[#E6E0D6] hover:border-[#C5A059]"
          >
            <Printer className="h-3.5 w-3.5 text-[#C5A059]" />
            <span>PDF</span>
          </button>

          <Link
            href="/admin/products"
            className="rounded-full bg-[#1A1816] px-4 py-2 text-xs font-bold text-[#C5A059]"
          >
            + 3D Studio Produk
          </Link>
        </div>
      </div>

      {/* Engine Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#ECF4EF] px-4 py-2.5 text-xs text-[#265C3E] border border-[#265C3E]/25">
        <span className="font-bold">
          ● Database Engine:{' '}
          {data.databaseMode === 'neon-postgresql'
            ? 'Neon.tech PostgreSQL Live (18 Relational Tables + Advisory Lock)'
            : 'Dynamic Runtime DB (Siap Auto-Bootstrap 18 Tabel ke Neon.tech PostgreSQL)'}
        </span>
        {loading && <span className="font-semibold">Menyegarkan metrik...</span>}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="admin-surface rounded-[24px] bg-white p-5 border border-[#E6E0D6] shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#6E675F]">{k.label}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F1E3] px-2.5 py-0.5 text-[10px] font-bold text-[#A37B35]">
                <TrendingUp className="h-3 w-3" />
                {k.badge}
              </span>
            </div>
            <p className="mt-3 font-serif text-2xl sm:text-3xl font-bold tabular-nums">
              {k.value}
            </p>
            <p className="mt-1 text-[11px] text-[#6E675F] tabular-nums">{k.sub}</p>
          </div>
        ))}
      </div>

      <AdminChartsClient
        revenueTrend={data.revenueTrend}
        categoryDistribution={data.categoryDistribution}
        revenueByBrand={data.revenueByBrand}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
          <h2 className="font-serif text-2xl font-semibold mb-4">
            Top 5 Produk Terlaris
          </h2>
          <div className="space-y-3">
            {data.topProducts.map((tp, i) => (
              <div
                key={tp.productId}
                className="admin-subsurface flex items-center justify-between rounded-2xl bg-[#FAF8F5] px-4 py-3 text-xs border border-[#E6E0D6]/60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1A1816] text-[10px] font-bold text-[#C5A059] tabular-nums">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold truncate">{tp.productName}</p>
                    <p className="text-[11px] text-[#6E675F]">
                      {tp.brandName} • {tp.unitsSold} unit terjual
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-bold tabular-nums">
                  Rp {tp.revenue.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BrandIcon name="admin/low-stock" size={18} />
              <h2 className="font-serif text-2xl font-semibold">
                Low Stock Alert (≤ 5)
              </h2>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs font-bold text-[#C5A059] hover:underline"
            >
              Kelola Batch →
            </Link>
          </div>

          {data.lowStockVariants.length === 0 ? (
            <p className="text-xs text-[#265C3E]">
              Seluruh SKU memiliki stok aman di atas 5 unit.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {data.lowStockVariants.map((lv) => (
                <div
                  key={lv.variantId}
                  className="flex items-center justify-between rounded-2xl bg-[#FDF4E7] px-4 py-3 text-xs border border-[#A35C14]/25 text-[#1A1816]"
                >
                  <div className="min-w-0">
                    <p className="font-bold truncate">
                      {lv.brandName} — {lv.productName}
                    </p>
                    <p className="text-[11px] text-[#6E675F]">
                      {lv.sizeLabel} • SKU: {lv.sku}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#8E2323] px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    Sisa {lv.stock}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
