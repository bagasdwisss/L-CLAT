'use client';

import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function AdminChartsClient({
  revenueTrend,
  categoryDistribution,
  revenueByBrand = [],
}: {
  revenueTrend: { date: string; revenue: number; orders: number }[];
  categoryDistribution: { category: string; count: number; revenue: number }[];
  revenueByBrand?: { brand: string; revenue: number; units: number }[];
}) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-7 admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
        <div className="mb-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C5A059]">
            Performa Penjualan Atelier
          </p>
          <h2 className="font-serif text-2xl font-semibold">
            Tren Pendapatan Harian (IDR)
          </h2>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueTrend}>
              <defs>
                <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C5A059" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#C5A059" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6E0D6" opacity={0.5} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6E675F' }} />
              <YAxis
                tickFormatter={(v) => `${Math.round(Number(v) / 1000000)}Jt`}
                tick={{ fontSize: 11, fill: '#6E675F' }}
              />
              <Tooltip
                formatter={(value: number) => [
                  `Rp ${Number(value).toLocaleString('id-ID')}`,
                  'Pendapatan',
                ]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#C5A059"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#goldFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="xl:col-span-5 admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6]">
        <div className="mb-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C5A059]">
            Kontribusi Maison Teratas
          </p>
          <h2 className="font-serif text-2xl font-semibold">
            Pendapatan per Maison (IDR)
          </h2>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={
                revenueByBrand.length > 0
                  ? revenueByBrand
                  : categoryDistribution.map((c) => ({
                      brand: c.category,
                      revenue: c.count * 1000000,
                    }))
              }
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E6E0D6" opacity={0.5} />
              <XAxis dataKey="brand" tick={{ fontSize: 10, fill: '#6E675F' }} />
              <YAxis
                tickFormatter={(v) => `${Math.round(Number(v) / 1000000)}Jt`}
                tick={{ fontSize: 10, fill: '#6E675F' }}
              />
              <Tooltip
                formatter={(value: number) => [
                  `Rp ${Number(value).toLocaleString('id-ID')}`,
                  'Pendapatan',
                ]}
              />
              <Bar dataKey="revenue" fill="#C5A059" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
