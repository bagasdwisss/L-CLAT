'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Bell, ChevronDown, LogOut, Menu, X } from 'lucide-react';
import { BrandIcon, BrandLogo } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currency,
    setCurrency,
    user,
    cartCount,
    wishlistIds,
    notifications,
  } = useEcommerce();

  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (pathname.startsWith('/admin')) return null;

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/catalog?search=${encodeURIComponent(q)}` : '/catalog');
  };

  const navLinks = [
    { href: '/', label: 'Atelier', active: pathname === '/' },
    { href: '/catalog', label: 'Koleksi', active: pathname.startsWith('/catalog') },
    { href: '/verify', label: 'Keaslian', active: pathname === '/verify' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/90 backdrop-blur-xl border-b border-[#E6E0D6]/85 transition-all no-print">
      <div className="mx-auto grid h-[76px] max-w-7xl grid-cols-3 items-center px-4 sm:px-6 lg:px-8">
        {/* LEFT ZONE: Editorial Minimalist Navigation */}
        <div className="flex items-center gap-4 lg:gap-7">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E0D6] bg-white/80 text-[#1A1816]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors ${
                  item.active
                    ? 'text-[#1A1816]'
                    : 'text-[#6E675F] hover:text-[#1A1816]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C5A059] transition-transform duration-300 origin-left ${
                    item.active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </Link>
            ))}

            {user?.role === 'ADMIN' && (
              <Link
                href="/admin/dashboard"
                className="rounded-full bg-[#1A1816] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C5A059] border border-[#C5A059]/60 transition hover:bg-[#2C2824]"
              >
                Admin
              </Link>
            )}
          </nav>
        </div>

        {/* CENTER ZONE: Centered Iconic Maison Emblem */}
        <div className="flex items-center justify-center">
          <Link
            href="/"
            className="group inline-flex items-center transition-opacity hover:opacity-85"
          >
            <BrandLogo variant="horizontal" className="h-8 sm:h-9 w-auto" />
          </Link>
        </div>

        {/* RIGHT ZONE: Serene Utility Actions */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2.5">
          {/* Clean Typography Currency Switcher */}
          <div
            role="group"
            aria-label="Currency selector"
            className="hidden md:inline-flex items-center gap-1.5 pr-2 mr-1 border-r border-[#E6E0D6] text-[11px] tracking-[0.14em]"
          >
            <button
              type="button"
              onClick={() => setCurrency('IDR')}
              className={`transition ${
                currency === 'IDR'
                  ? 'font-bold text-[#1A1816] underline decoration-[#C5A059] underline-offset-4'
                  : 'text-[#6E675F] hover:text-[#1A1816]'
              }`}
            >
              IDR
            </button>
            <span className="text-[#E6E0D6]">/</span>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`transition ${
                currency === 'USD'
                  ? 'font-bold text-[#1A1816] underline decoration-[#C5A059] underline-offset-4'
                  : 'text-[#6E675F] hover:text-[#1A1816]'
              }`}
            >
              USD
            </button>
          </div>

          {/* Inline Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Cari produk"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#1A1816] transition hover:bg-white hover:shadow-xs"
          >
            <BrandIcon name="storefront/search" size={17} />
          </button>

          {/* Notification Center (Signed-in Users) */}
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setUserMenuOpen(false);
                }}
                aria-label="Notifikasi"
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#1A1816] transition hover:bg-white"
              >
                <Bell className="h-[17px] w-[17px]" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C5A059] ring-2 ring-[#FAF8F5]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-white p-4 shadow-2xl border border-[#E6E0D6] z-50">
                  <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-2.5">
                    <p className="font-serif text-lg font-semibold text-[#1A1816]">
                      Notifikasi Pesanan
                    </p>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-semibold text-[#6E675F] hover:text-[#1A1816]"
                    >
                      Tutup
                    </button>
                  </div>
                  <div className="mt-2.5 max-h-72 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="py-5 text-center text-xs text-[#6E675F]">
                        Belum ada pembaruan pengiriman.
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

          {/* Wishlist Icon */}
          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="relative hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-[#1A1816] transition hover:bg-white"
          >
            <BrandIcon name="storefront/wishlist" size={17} />
            {wishlistIds.length > 0 && (
              <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#C5A059] text-[9px] font-bold text-[#1A1816]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Luxury Bag Pill */}
          <Link
            href="/cart"
            aria-label="Tas Belanja"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1A1816] px-3.5 text-[11px] font-semibold text-[#FAF8F5] shadow-xs transition hover:bg-[#2C2824]"
          >
            <BrandIcon name="storefront/luxury-bag" size={15} className="invert" />
            <span>{cartCount}</span>
          </Link>

          {/* Account Menu / Login CTA */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[11px] font-semibold text-[#1A1816] border border-[#E6E0D6] transition hover:border-[#C5A059]"
              >
                <BrandIcon name="storefront/user" size={15} />
                <span className="hidden xl:inline max-w-[82px] truncate">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="h-3 w-3 text-[#6E675F]" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-3 w-60 rounded-2xl bg-white p-2 shadow-2xl border border-[#E6E0D6] z-50 text-xs">
                  <div className="border-b border-[#E6E0D6] px-3 py-2.5">
                    <p className="font-bold text-[#1A1816] truncate">{user.name}</p>
                    <p className="text-[11px] text-[#6E675F] truncate">{user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-[#F7F1E3] px-2 py-0.5 text-[10px] font-bold text-[#C5A059]">
                      {user.role}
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
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A1816] border border-[#E6E0D6] transition hover:border-[#C5A059]"
            >
              <BrandIcon name="storefront/user" size={14} />
              <span className="hidden sm:inline">Masuk</span>
            </Link>
          )}
        </div>
      </div>

      {/* Expandable Editorial Quick Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E6E0D6] bg-white/95 px-4 py-3 backdrop-blur-md">
          <form
            onSubmit={handleQuickSearch}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <BrandIcon name="storefront/search" size={16} />
            <input
              type="search"
              autoFocus
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Cari La Mer, La Prairie, Dior Prestige, serum, atau bahan aktif..."
              className="flex-1 bg-transparent py-1 text-xs text-[#1A1816] placeholder:text-[#6E675F] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#1A1816] px-4 py-1.5 text-[11px] font-semibold text-[#FAF8F5]"
            >
              Cari
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Tutup pencarian"
              className="p-1 text-[#6E675F] hover:text-[#1A1816]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E6E0D6] bg-[#FAF8F5] px-5 py-5 space-y-3 text-xs font-semibold">
          <div className="flex items-center justify-between pb-2 border-b border-[#E6E0D6]">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#6E675F]">
              Mata Uang
            </span>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrency('IDR')}
                className={currency === 'IDR' ? 'font-bold text-[#1A1816] underline decoration-[#C5A059]' : 'text-[#6E675F]'}
              >
                IDR
              </button>
              <span className="text-[#E6E0D6]">/</span>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={currency === 'USD' ? 'font-bold text-[#1A1816] underline decoration-[#C5A059]' : 'text-[#6E675F]'}
              >
                USD
              </button>
            </div>
          </div>

          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 uppercase tracking-[0.16em] text-[#1A1816]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/orders"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 uppercase tracking-[0.16em] text-[#1A1816]"
          >
            Pesanan &amp; Tracking
          </Link>
          <Link
            href="/account/wishlist"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 uppercase tracking-[0.16em] text-[#1A1816]"
          >
            Wishlist ({wishlistIds.length})
          </Link>
        </div>
      )}
    </header>
  );
}
