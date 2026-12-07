'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { ExternalLink, LogOut } from 'lucide-react';
import { BrandIcon, BrandLogo } from '@/components/ui/BrandAssets';

const NAV_ITEMS = [
  {
    href: '/admin/dashboard',
    label: 'Dashboard Analitik',
    icon: 'admin/analytics' as const,
  },
  {
    href: '/admin/products',
    label: 'Produk & Varian (72+)',
    icon: 'admin/inventory' as const,
  },
  {
    href: '/admin/orders',
    label: 'Pesanan & Kurir SCBD',
    icon: 'admin/orders' as const,
  },
  {
    href: '/admin/vouchers',
    label: 'Voucher & Promo',
    icon: 'storefront/voucher' as const,
  },
];

export function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full lg:w-68 shrink-0 flex-col justify-between bg-[#1A1816] text-[#FAF8F5] lg:min-h-dvh p-5 border-b lg:border-b-0 lg:border-r border-[#C5A059]/25">
      <div>
        <Link href="/admin/dashboard" className="block pb-5 border-b border-white/10">
          <BrandLogo variant="admin" className="h-10 w-auto" />
        </Link>

        <nav aria-label="Admin navigation" className="mt-5 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#C5A059] text-[#1A1816] font-bold'
                    : 'text-[#FAF8F5]/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <BrandIcon
                  name={item.icon}
                  size={18}
                  className={active ? '' : 'invert opacity-85'}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="hidden lg:block space-y-3 border-t border-white/10 pt-4 text-xs">
        <div className="rounded-2xl bg-white/5 p-3">
          <p className="font-bold text-[#FAF8F5] truncate">{adminName}</p>
          <p className="text-[11px] text-[#C5A059] truncate">{adminEmail}</p>
        </div>

        <Link
          href="/"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-[#FAF8F5]/80 hover:bg-white/10"
        >
          <span>Lihat Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 font-semibold text-[#F87171] hover:bg-white/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Keluar Admin</span>
        </button>
      </div>
    </aside>
  );
}
