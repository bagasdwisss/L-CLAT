import React from 'react';
import Link from 'next/link';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { AdminChartsClient } from '@/components/admin/AdminChartsClient';
import { getAdminAnalytics } from '@/lib/db-service';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const analytics = await getAdminAnalytics();

  const kpis = [
    {
      label: 'Total Pendapatan (PAID)',
      value: `Rp ${analytics.totalRevenue.toLocaleString('id-ID')}`,
      sub: 'Transaksi terverifikasi lunas',
      icon: 'admin/analytics' as const,
    },
    {
      label: 'Total Pesanan Masuk',
      value: String(analytics.totalOrders),
      sub: `${analytics.ordersNeedDispatch} perlu proses kurir SCBD`,
      icon: 'admin/orders' as const,
    },
    {
      label: 'Produk & SKU Aktif',
      value: `${analytics.activeProductsCount} Produk`,
      sub: `${analytics.totalSkusCount} total varian ukuran`,
      icon: 'admin/inventory' as const,
    },
    {
      label: 'Peringatan Stok Rendah',
      value: `${analytics.lowStockVariants.length} SKU`,
      sub: `Ambang batas ≤ 5 unit (${analytics.totalCustomersCount} Pelanggan)`,
      icon: 'admin/low-stock' as const,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            L&apos;ÉCLAT Atelier Operations • SCBD HQ
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
            Executive Analytics Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#265C3E] border border-[#E6E0D6]">
            ● Engine:{' '}
            {analytics.databaseMode === 'neon-postgresql'
              ? 'Neon.tech PostgreSQL Live'
              : 'Dynamic Runtime DB (Ready for Neon)'}
          </span>
          <Link
            href="/admin/products"
            className="rounded-full bg-[#1A1816] px-4 py-2 text-xs font-bold text-[#C5A059]"
          >
            + Kelola Produk
          </Link>
        </div>
      </div>

      {/* Neon.tech PostgreSQL Live Status Banner */}
      {analytics.databaseMode !== 'neon-postgresql' && (
        <div className="rounded-[22px] bg-[#FDF4E7] p-4 border border-[#A35C14]/30 text-xs text-[#A35C14]">
          <p className="font-bold">
            Mode Penyimpanan Sementara Aktif — Hubungkan Database Neon.tech PostgreSQL untuk Persistensi Penuh:
          </p>
          <p className="mt-1 leading-relaxed text-[#6E675F]">
            Buka <strong>Vercel Project Settings → Storage → Add Neon Postgres</strong> (atau tambahkan variabel <code className="font-mono font-bold text-[#1A1816]">DATABASE_URL</code> dari Neon.tech). Saat terhubung, sistem akan <strong>otomatis membuat seluruh 12 tabel Prisma dan mengisi 72+ produk, 149 SKU, akun Admin/Buyer, serta voucher</strong> ke PostgreSQL Neon Anda.
          </p>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-[24px] bg-white p-5 border border-[#E6E0D6] shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#6E675F]">{k.label}</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F5]">
                <BrandIcon name={k.icon} size={18} />
              </div>
            </div>
            <p className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-[#1A1816]">
              {k.value}
            </p>
            <p className="mt-1 text-[11px] text-[#6E675F]">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Recharts Visualizations */}
      <AdminChartsClient
        revenueTrend={analytics.revenueTrend}
        categoryDistribution={analytics.categoryDistribution}
      />

      {/* Bottom Tables: Top 5 Products & Low Stock Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
          <h2 className="font-serif text-2xl font-semibold text-[#1A1816] mb-4">
            Top 5 Produk Terlaris
          </h2>
          <div className="space-y-3">
            {analytics.topProducts.map((tp, i) => (
              <div
                key={tp.productId}
                className="flex items-center justify-between rounded-2xl bg-[#FAF8F5] px-4 py-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1A1816] text-[10px] font-bold text-[#C5A059]">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-[#1A1816] truncate">{tp.productName}</p>
                    <p className="text-[11px] text-[#6E675F]">
                      {tp.brandName} • {tp.unitsSold} unit terjual
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-bold text-[#1A1816]">
                  Rp {tp.revenue.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BrandIcon name="admin/low-stock" size={18} />
              <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                Low Stock Alert (≤ 5)
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-[#C5A059] hover:underline"
            >
              Restock →
            </Link>
          </div>

          {analytics.lowStockVariants.length === 0 ? (
            <p className="text-xs text-[#265C3E]">
              Seluruh SKU memiliki stok aman di atas 5 unit.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {analytics.lowStockVariants.map((lv) => (
                <div
                  key={lv.variantId}
                  className="flex items-center justify-between rounded-2xl bg-[#FDF4E7] px-4 py-3 text-xs border border-[#A35C14]/25"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#1A1816] truncate">
                      {lv.brandName} — {lv.productName}
                    </p>
                    <p className="text-[11px] text-[#6E675F]">
                      {lv.sizeLabel} • SKU: {lv.sku}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#8E2323] px-2.5 py-0.5 text-[11px] font-bold text-white">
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
