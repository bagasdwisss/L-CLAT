'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Bell, ChevronDown, LogOut, Menu, X } from 'lucide-react';
import { BrandIcon, BrandLogo } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';

export function Navbar() {
  const pathname = usePathname();
  const {
    currency,
    setCurrency,
    user,
    cartCount,
    wishlistIds,
    notifications,
  } = useEcommerce();

  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin routes render their own dedicated dark Atelier Admin Sidebar
  if (pathname.startsWith('/admin')) return null;

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="glass-nav sticky top-0 z-40 w-full no-print">
      {/* Top SCBD Atelier Announcement Strip */}
      <div className="bg-[#1A1816] px-4 py-1.5 text-center text-[11px] tracking-[0.14em] text-[#FAF8F5]">
        <span>
          L&apos;ÉCLAT ATELIER HQ — DISTRICT 8 SCBD, JAKARTA SELATAN • 100% BPOM AUTHENTIC &amp; COMPLIMENTARY WHITE-GLOVE GIFT BOX
        </span>
      </div>

      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Official Adapted Horizontal SVG Logo + Nav Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden p-1.5 text-[#1A1816]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="shrink-0">
            <BrandLogo variant="horizontal" className="h-9 w-auto" />
          </Link>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 text-xs font-semibold uppercase tracking-[0.14em]">
            <Link
              href="/"
              className={
                pathname === '/'
                  ? 'text-[#1A1816] border-b-2 border-[#C5A059] pb-1'
                  : 'text-[#6E675F] hover:text-[#1A1816]'
              }
            >
              Atelier
            </Link>
            <Link
              href="/catalog"
              className={
                pathname.startsWith('/catalog')
                  ? 'text-[#1A1816] border-b-2 border-[#C5A059] pb-1'
                  : 'text-[#6E675F] hover:text-[#1A1816]'
              }
            >
              Katalog 72+ Koleksi
            </Link>
            <Link
              href="/verify"
              className={`inline-flex items-center gap-1.5 ${
                pathname === '/verify'
                  ? 'text-[#1A1816] border-b-2 border-[#C5A059] pb-1'
                  : 'text-[#6E675F] hover:text-[#1A1816]'
              }`}
            >
              <BrandIcon name="storefront/authentic-shield" size={15} />
              <span>Batch Verifier</span>
            </Link>
            {user?.role === 'ADMIN' && (
              <Link
                href="/admin/dashboard"
                className="rounded-full bg-[#1A1816] px-3.5 py-1.5 text-[11px] font-bold text-[#C5A059] border border-[#C5A059]/60"
              >
                Admin Atelier →
              </Link>
            )}
          </nav>
        </div>

        {/* Right: Multi-Currency, Search, Notifications, Wishlist, Cart, Account */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Multi-Currency Switcher (IDR / USD — PRD Section 7.2) */}
          <div
            role="group"
            aria-label="Currency selector"
            className="hidden sm:inline-flex items-center rounded-full bg-white p-0.5 border border-[#E6E0D6] text-[11px] font-bold"
          >
            <button
              type="button"
              onClick={() => setCurrency('IDR')}
              className={`rounded-full px-2.5 py-1 transition ${
                currency === 'IDR' ? 'bg-[#1A1816] text-[#FAF8F5]' : 'text-[#6E675F]'
              }`}
            >
              IDR
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`rounded-full px-2.5 py-1 transition ${
                currency === 'USD' ? 'bg-[#1A1816] text-[#FAF8F5]' : 'text-[#6E675F]'
              }`}
            >
              USD
            </button>
          </div>

          {/* Quick Catalog Search Link */}
          <Link
            href="/catalog"
            aria-label="Cari Produk"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#E6E0D6] transition hover:border-[#C5A059]"
          >
            <BrandIcon name="storefront/search" size={18} />
          </Link>

          {/* Notification Center Bell (PRD Section 7.4) */}
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setUserMenuOpen(false);
                }}
                aria-label="Notifikasi Pengiriman & Pembayaran"
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#E6E0D6] transition hover:border-[#C5A059]"
              >
                <Bell className="h-4 w-4 text-[#1A1816]" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#C5A059] text-[10px] font-bold text-[#1A1816]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white p-4 shadow-2xl border border-[#E6E0D6] z-50">
                  <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-2.5">
                    <p className="font-serif text-lg font-semibold text-[#1A1816]">
                      Pusat Notifikasi
                    </p>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#6E675F] hover:text-[#1A1816]"
                    >
                      Tutup
                    </button>
                  </div>
                  <div className="mt-2.5 max-h-72 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#6E675F]">
                        Belum ada pembaruan pengiriman terbaru.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setNotifOpen(false)}
                          className="block rounded-xl bg-[#FAF8F5] p-3 text-xs transition hover:bg-[#F4F0EA]"
                        >
                          <p className="font-bold text-[#1A1816]">{n.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-[#6E675F]">{n.message}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Wishlist */}
          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#E6E0D6] transition hover:border-[#C5A059]"
          >
            <BrandIcon name="storefront/wishlist" size={18} />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1A1816] text-[10px] font-bold text-[#FAF8F5]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Shopping Bag */}
          <Link
            href="/cart"
            aria-label="Keranjang Belanja"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1A1816] px-3.5 text-xs font-semibold text-[#FAF8F5] transition hover:bg-[#2C2824]"
          >
            <BrandIcon name="storefront/luxury-bag" size={17} className="invert" />
            <span>{cartCount}</span>
          </Link>

          {/* User Account / Login */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
              >
                <BrandIcon name="storefront/user" size={16} />
                <span className="hidden md:inline max-w-[96px] truncate">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6E675F]" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white p-2 shadow-2xl border border-[#E6E0D6] z-50 text-xs">
                  <div className="border-b border-[#E6E0D6] px-3 py-2.5">
                    <p className="font-bold text-[#1A1816] truncate">{user.name}</p>
                    <p className="text-[11px] text-[#6E675F] truncate">{user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-[#F7F1E3] px-2 py-0.5 text-[10px] font-bold text-[#C5A059]">
                      ROLE: {user.role}
                    </span>
                  </div>

                  <div className="py-1 space-y-0.5">
                    {user.role === 'ADMIN' && (
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="block rounded-xl px-3 py-2 font-bold text-[#1A1816] hover:bg-[#FAF8F5]"
                      >
                        Admin Atelier Dashboard
                      </Link>
                    )}
                    <Link
                      href="/orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="block rounded-xl px-3 py-2 font-medium text-[#1A1816] hover:bg-[#FAF8F5]"
                    >
                      Pesanan &amp; Live Tracking
                    </Link>
                    <Link
                      href="/account/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="block rounded-xl px-3 py-2 font-medium text-[#1A1816] hover:bg-[#FAF8F5]"
                    >
                      Profil &amp; Buku Alamat
                    </Link>
                    <Link
                      href="/account/wishlist"
                      onClick={() => setUserMenuOpen(false)}
                      className="block rounded-xl px-3 py-2 font-medium text-[#1A1816] hover:bg-[#FAF8F5]"
                    >
                      Daftar Wishlist
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-[#E6E0D6] px-3 py-2 font-semibold text-[#8E2323] hover:bg-[#FCECEC]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Keluar Akun</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#1A1816] border border-[#E6E0D6] hover:border-[#1A1816]"
            >
              <BrandIcon name="storefront/user" size={16} />
              <span>Masuk</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E6E0D6] bg-[#FAF8F5] px-4 py-4 space-y-3 text-xs font-semibold">
          <div className="flex items-center justify-between">
            <span className="text-[#6E675F]">Mata Uang:</span>
            <div className="inline-flex rounded-full bg-white p-0.5 border border-[#E6E0D6]">
              <button
                type="button"
                onClick={() => setCurrency('IDR')}
                className={`rounded-full px-3 py-1 ${
                  currency === 'IDR' ? 'bg-[#1A1816] text-white' : ''
                }`}
              >
                IDR
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`rounded-full px-3 py-1 ${
                  currency === 'USD' ? 'bg-[#1A1816] text-white' : ''
                }`}
              >
                USD
              </button>
            </div>
          </div>
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-[#1A1816]"
          >
            Beranda Atelier
          </Link>
          <Link
            href="/catalog"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-[#1A1816]"
          >
            Katalog 72+ Produk Mewah
          </Link>
          <Link
            href="/verify"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-[#1A1816]"
          >
            Verifikasi Keaslian Kode Batch
          </Link>
          <Link
            href="/orders"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-[#1A1816]"
          >
            Riwayat Pesanan &amp; Peta Kurir
          </Link>
        </div>
      )}
    </header>
  );
}
