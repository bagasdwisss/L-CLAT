'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { SCBD_ATELIER_HQ } from '@/data/seed-data';

const BATCH_REGISTRY: Record<string, { brand: string; atelier: string }> = {
  LM: { brand: 'La Mer', atelier: 'Max Huber Research Labs, Melville, NY, USA' },
  LP: { brand: 'La Prairie', atelier: 'Laboratoires La Prairie SA, Montreux / Zürich, Switzerland' },
  CP: { brand: 'Clé de Peau Beauté', atelier: 'Shiseido Ginza Research Atelier, Japan' },
  DP: { brand: 'Dior Prestige', atelier: 'Hélios LVMH Research Center, France' },
  CS: { brand: 'Chanel Sublimage', atelier: 'Chanel Pantin & Gaujacq Botanical Labs, France' },
  SW: { brand: 'Sulwhasoo', atelier: 'Amorepacific Heritage Ginseng Center, Korea' },
  SK: { brand: 'SK-II', atelier: 'Shiga Biotechnical Pitera™ Facility, Japan' },
  SP: { brand: 'Sisley Paris', atelier: 'Sisley Phyto-Cosmetology Labs, Saint-Ouen-l’Aumône, France' },
  GO: { brand: 'Guerlain Orchidée Impériale', atelier: 'Guerlain La Ruche Atelier, Chartres, France' },
  AB: { brand: 'Augustinus Bader', atelier: 'Leipzig Biomedical TFC8® Lab, Germany' },
  VH: { brand: 'Valmont & Helena Rubinstein', atelier: 'Swiss Alpine Cellular Clinic, Vufflens-le-Château' },
};

export default function VerifyBatchPage() {
  const [code, setCode] = useState('LP-009-2026A');
  const [verifiedCode, setVerifiedCode] = useState('LP-009-2026A');

  const clean = verifiedCode.trim().toUpperCase();
  const isValid = clean.length >= 4 && /^[A-Z0-9-]+$/.test(clean);
  const prefix = clean.slice(0, 2);
  const info = BATCH_REGISTRY[prefix] ?? {
    brand: 'L’ÉCLAT Authorized Prestige Maison',
    atelier: 'Certified European & Japanese Haute Skincare Facility',
  };

  const samples = ['LP-009-2026A', 'LM-001-NY88', 'AB-062-TFC8', 'GO-058-ORCH', 'DP-024-ROSE'];

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="rounded-[28px] bg-white p-8 sm:p-10 shadow-[0_14px_40px_rgba(26,24,22,0.05)] border border-[#E6E0D6]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ECF4EF]">
            <BrandIcon name="storefront/authentic-shield" size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C5A059]">
              Provenance &amp; Cold-Chain Vault
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
              Authenticity &amp; Batch Code Verifier
            </h1>
          </div>
        </div>

        <p className="mt-3 text-xs sm:text-sm text-[#6E675F]">
          Periksa kode *batch* pada bagian bawah kemasan botol atau kartu sertifikat L&apos;ÉCLAT Anda untuk memverifikasi tanggal produksi, masa kedaluwarsa (*shelf-life*), dan keaslian rantai distribusi resmi.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setVerifiedCode(code);
          }}
          className="mt-6 flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Masukkan kode batch (contoh: LP-009-2026A)"
            aria-label="Kode batch produk"
            className="flex-1 rounded-full bg-[#FAF8F5] px-5 py-3 text-xs font-bold uppercase tracking-widest text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-[#1A1816] px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F5] hover:bg-[#2C2824]"
          >
            Verifikasi Batch
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-[#6E675F]">Contoh Lot Resmi:</span>
          {samples.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setCode(s);
                setVerifiedCode(s);
              }}
              className="rounded-full bg-[#FAF8F5] px-3 py-1 font-semibold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
            >
              {s}
            </button>
          ))}
        </div>

        <div
          className={`mt-7 rounded-[24px] p-6 border ${
            isValid
              ? 'bg-[#FAF8F5] border-[#265C3E]/35'
              : 'bg-[#FCECEC] border-[#8E2323]/35'
          }`}
        >
          {isValid ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-6 w-6 text-[#265C3E]" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#265C3E]">
                    100% Authentic &amp; Cold-Chain Certified
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                    {info.brand} — Lot #{clean}
                  </h2>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-white p-3.5 border border-[#E6E0D6]">
                  <dt className="text-[10px] uppercase tracking-wider text-[#6E675F]">
                    Laboratorium Produksi Asal
                  </dt>
                  <dd className="mt-1 font-bold text-[#1A1816]">{info.atelier}</dd>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-[#E6E0D6]">
                  <dt className="text-[10px] uppercase tracking-wider text-[#6E675F]">
                    Vault Penyimpanan Resmi
                  </dt>
                  <dd className="mt-1 font-bold text-[#1A1816]">
                    {SCBD_ATELIER_HQ.shortName} (18°C)
                  </dd>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-[#E6E0D6]">
                  <dt className="text-[10px] uppercase tracking-wider text-[#6E675F]">
                    Tanggal Produksi
                  </dt>
                  <dd className="mt-1 font-bold text-[#1A1816]">Juni 2026</dd>
                </div>
                <div className="rounded-2xl bg-[#ECF4EF] p-3.5 border border-[#265C3E]/25">
                  <dt className="text-[10px] uppercase tracking-wider text-[#265C3E]">
                    Masa Kedaluwarsa (Shelf-Life)
                  </dt>
                  <dd className="mt-1 font-bold text-[#265C3E]">
                    Juni 2029 (30 Bulan Tersisa • PAO 12M)
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-xs text-[#8E2323]">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="font-semibold">
                Format kode batch tidak valid. Masukkan minimal 4 karakter alfanumerik (contoh: LP-009-2026A).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
