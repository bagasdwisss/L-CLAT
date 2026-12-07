'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  Activity,
  Award,
  BarChart3,
  Boxes,
  Command,
  LogOut,
  MessageSquare,
  Moon,
  Package,
  Search,
  Settings,
  ShieldCheck,
  Store,
  Sun,
  Tag,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandAssets';

const ADMIN_NAV = [
  { href: '/admin/dashboard', label: 'Dashboard Analitik', icon: BarChart3, keywords: 'kpi gmv omzet chart' },
  { href: '/admin/products', label: '3D Studio & Produk', icon: Package, keywords: 'katalog sku 3d inci bulk' },
  { href: '/admin/brands', label: 'Maisons / Brand', icon: Award, keywords: 'maison brand negara' },
  { href: '/admin/inventory', label: 'Batch & Inventory', icon: Boxes, keywords: 'stok expiry kadaluarsa ledger' },
  { href: '/admin/orders', label: 'Pesanan & Kurir', icon: Truck, keywords: 'order tracking resi autopilot cancel' },
  { href: '/admin/vouchers', label: 'Voucher & Promo', icon: Tag, keywords: 'diskon promo kupon vip' },
  { href: '/admin/customers', label: 'CRM Pelanggan VIP', icon: Users, keywords: 'customer ltv prive noir' },
  { href: '/admin/reviews', label: 'Moderasi Ulasan', icon: MessageSquare, keywords: 'review concierge balas' },
  { href: '/admin/settings', label: 'CMS, Sampel & Kurir', icon: Settings, keywords: 'hero cms sample kurir kurs appointment' },
  { href: '/admin/audit', label: 'Audit Log & Tim', icon: ShieldCheck, keywords: 'log keamanan role tim' },
];

export function AdminLayoutShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [darkTheme, setDarkTheme] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('leclat_admin_obsidian');
      if (saved === '1') setDarkTheme(true);
    } catch {}

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === 'Escape') setCmdOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleTheme = () => {
    setDarkTheme((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('leclat_admin_obsidian', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  const filteredCmd = ADMIN_NAV.filter((n) => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return true;
    return n.label.toLowerCase().includes(q) || n.keywords.includes(q);
  });

  return (
    <div
      data-admin-theme={darkTheme ? 'obsidian' : 'ivory'}
      className={`flex min-h-dvh flex-col lg:flex-row transition-colors duration-300 ${
        darkTheme ? 'bg-[#121110] text-[#F4F0EA]' : 'bg-[#FAF8F5] text-[#1A1816]'
      }`}
    >
      {/* Persistent Obsidian Sidebar */}
      <aside className="no-print w-full lg:w-68 shrink-0 bg-[#1A1816] text-[#FAF8F5] border-r border-[#2E2A25] flex flex-col justify-between">
        <div>
          <div className="border-b border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Link href="/admin/dashboard" className="inline-flex items-center">
                <BrandLogo variant="light" className="h-9 w-auto" />
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                title={darkTheme ? 'Mode Ivory Atelier' : 'Mode Obsidian Atelier'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[#C5A059] hover:bg-white/20"
              >
                {darkTheme ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Atelier OS v4.0 Live
              </span>
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 font-bold text-[#C5A059] hover:bg-white/15"
              >
                <Command className="h-2.5 w-2.5" />
                <span>⌘K</span>
              </button>
            </div>
          </div>

          <nav className="p-3 space-y-0.5 text-xs">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-semibold transition ${
                    active
                      ? 'bg-[#C5A059] text-[#1A1816]'
                      : 'text-[#FAF8F5]/78 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-4 space-y-2 text-xs">
          <div className="rounded-xl bg-white/5 p-3 border border-white/10">
            <p className="font-bold text-[#C5A059] truncate">{adminName}</p>
            <p className="text-[11px] text-white/65 truncate">{adminEmail}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 font-semibold text-white hover:bg-white/15"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Toko</span>
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/' })}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8E2323]/80 py-2 font-semibold text-white hover:bg-[#8E2323]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Dynamic Workspace */}
      <div className="flex-1 overflow-x-hidden p-4 sm:p-8">{children}</div>

      {/* Admin Command Palette (Cmd/Ctrl + K) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-24 backdrop-blur-xs no-print">
          <div className="w-full max-w-lg overflow-hidden rounded-[24px] bg-[#1A1816] text-[#FAF8F5] shadow-2xl border border-[#C5A059]/40">
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 text-[#C5A059]" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredCmd[0]) {
                    router.push(filteredCmd[0].href);
                    setCmdOpen(false);
                    setCmdQuery('');
                  }
                }}
                placeholder="Lompat ke modul Admin OS (mis. 3D Studio, Batch, CRM, Audit)..."
                className="flex-1 bg-transparent text-xs text-white placeholder:text-white/50 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-white/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredCmd.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      router.push(item.href);
                      setCmdOpen(false);
                      setCmdQuery('');
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-white/10"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#C5A059]" />
                      <span>{item.label}</span>
                    </span>
                    <span className="text-[10px] text-white/45 font-mono">{item.href}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setCmdOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl border-t border-white/10 px-3.5 py-2.5 text-left text-xs font-semibold text-[#C5A059] hover:bg-white/10"
              >
                <Activity className="h-4 w-4" />
                <span>
                  Ganti Tema: {darkTheme ? 'Ivory Editorial Mode' : 'Obsidian Atelier Dark Mode'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
