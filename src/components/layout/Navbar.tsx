'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  History,
  ScanFace,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function Navbar() {
  const pathname = usePathname();
  const {
    lang,
    setLang,
    cartCount,
    cartConflicts,
    setIsCartOpen,
    setIsConciergeOpen,
    setIsTrackerOpen,
    setIsVerifierOpen,
  } = useStore();

  return (
    <header className="glass-header sticky top-0 z-40 w-full">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left Navigation Links (Design System Section 4.1) */}
        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-5">
          <Link
            href="/"
            className={`text-xs sm:text-sm font-medium transition ${
              pathname === '/'
                ? 'text-[#141414] font-semibold'
                : 'text-[#6E6A66] hover:text-[#141414]'
            }`}
          >
            {lang === 'id' ? 'Katalog' : 'Maison Catalog'}
          </Link>

          <Link
            href="/scanner"
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              pathname === '/scanner'
                ? 'bg-[#141414] text-white'
                : 'bg-white text-[#141414] border border-[#E5E2DC] hover:border-[#C59B43]'
            }`}
          >
            <ScanFace className="h-3.5 w-3.5 text-[#C59B43]" />
            <span>{lang === 'id' ? 'AI Face Scan' : 'AI Face Scan'}</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsVerifierOpen(true)}
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6A66] transition hover:text-[#141414]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#C59B43]" />
            <span>{lang === 'id' ? 'Cek Keaslian Batch' : 'Batch Authenticity'}</span>
          </button>
        </nav>

        {/* Center Editorial Serif Logo */}
        <Link
          href="/"
          className="font-serif text-2xl sm:text-[28px] font-semibold tracking-[0.18em] text-[#141414]"
        >
          L&apos;ÉCLAT
        </Link>

        {/* Right Actions: Bilingual Switch, Concierge, Progress Tracker, Shopping Bag */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Bilingual Switcher (PRD Bilingual ID/EN) */}
          <div
            role="group"
            aria-label="Language selector"
            className="hidden sm:inline-flex items-center rounded-full bg-white p-0.5 border border-[#E5E2DC] text-[11px] font-semibold"
          >
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`rounded-full px-2 py-0.5 transition ${
                lang === 'id' ? 'bg-[#141414] text-white' : 'text-[#6E6A66]'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-full px-2 py-0.5 transition ${
                lang === 'en' ? 'bg-[#141414] text-white' : 'text-[#6E6A66]'
              }`}
            >
              EN
            </button>
          </div>

          {/* Mobile compact language toggle */}
          <button
            type="button"
            onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
            aria-label="Switch language"
            className="sm:hidden flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E5E2DC] text-[11px] font-bold text-[#141414]"
          >
            {lang.toUpperCase()}
          </button>

          {/* AI Beauty Concierge Button */}
          <button
            type="button"
            onClick={() => setIsConciergeOpen(true)}
            aria-label="AI Luxury Beauty Concierge"
            title={lang === 'id' ? 'AI Beauty Concierge 24/7' : 'AI Beauty Concierge 24/7'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#E5E2DC] text-[#141414] transition hover:border-[#C59B43]"
          >
            <Sparkles className="h-4 w-4 text-[#C59B43]" />
          </button>

          {/* Skin Progress Tracker Timeline Button */}
          <button
            type="button"
            onClick={() => setIsTrackerOpen(true)}
            aria-label="Skin Progress Tracker"
            title="Skin Progress Tracker"
            className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#E5E2DC] text-[#141414] transition hover:border-[#C59B43]"
          >
            <History className="h-4 w-4" />
          </button>

          {/* Cart Button with Conflict Warning Indicator */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={lang === 'id' ? 'Keranjang Belanja' : 'Shopping Bag'}
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-[#141414] px-3.5 text-xs font-semibold text-white transition hover:bg-[#2A2A2A]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{cartCount}</span>
            {cartConflicts.length > 0 && (
              <span
                title={
                  lang === 'id'
                    ? 'Terdapat peringatan konflik bahan aktif di keranjang'
                    : 'Active ingredient conflict detected in bag'
                }
                className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FEE2E2] text-[#991B1B] ring-2 ring-[#F5F4F2]"
              >
                <AlertTriangle className="h-2.5 w-2.5" />
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
