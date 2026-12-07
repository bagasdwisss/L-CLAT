'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function Footer() {
  const { lang, setIsVerifierOpen, setIsConciergeOpen } = useStore();

  return (
    <footer className="border-t border-[#E5E2DC] bg-white/80">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-2xl font-semibold tracking-[0.18em] text-[#141414]">
              L&apos;ÉCLAT
            </p>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#6E6A66]">
              {lang === 'id'
                ? 'Butik e-commerce luxury skincare dengan pemetaan kontur wajah AI 468-titik secara lokal di perangkat Anda dan transparansi klinis Efek Baik & Efek Buruk.'
                : 'Haute skincare destination uniting on-device 468-point facial contour AI with full clinical Risk & Benefit transparency.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#141414]">
            <Link
              href="/scanner"
              className="rounded-full bg-[#F5F4F2] px-4 py-2 border border-[#E5E2DC] hover:border-[#C59B43]"
            >
              AI Face Scanner
            </Link>
            <button
              type="button"
              onClick={() => setIsVerifierOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F4F2] px-4 py-2 border border-[#E5E2DC] hover:border-[#C59B43]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#2E6F40]" />
              <span>{lang === 'id' ? 'Verifikasi Batch' : 'Batch Verifier'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsConciergeOpen(true)}
              className="rounded-full bg-[#141414] px-4 py-2 text-white hover:bg-[#2A2A2A]"
            >
              {lang === 'id' ? 'Tanya Concierge' : 'Ask Concierge'}
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-[#F5F4F2] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#6E6A66]">
          <p>
            {lang === 'id'
              ? 'Disclaimer Medis: Analisis AI L’ÉCLAT bersifat informatif untuk personalisasi kosmetik dan bukan pengganti diagnosis dokter spesialis kulit (dermatolog).'
              : 'Medical Disclaimer: L’ÉCLAT AI analysis provides cosmetic personalization and does not replace professional dermatological consultation.'}
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} L&apos;ÉCLAT Maison.</p>
        </div>
      </div>
    </footer>
  );
}
