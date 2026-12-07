'use client';

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { verifyLuxuryBatchCode } from '@/lib/recommendation-engine';
import { BatchVerificationResult } from '@/types/skincare';

export function BatchVerifierModal() {
  const { lang, isVerifierOpen, setIsVerifierOpen } = useStore();
  const [batchCode, setBatchCode] = useState('LP-2026-884A');
  const [result, setResult] = useState<BatchVerificationResult | null>(() =>
    verifyLuxuryBatchCode('LP-2026-884A')
  );

  if (!isVerifierOpen) return null;

  const sampleCodes = ['LP-2026-884A', 'LM-NY-9042', 'DP-FR-3108', 'SK-JP-6142', 'SW-KR-7720'];

  const handleVerify = (codeToVerify: string) => {
    setBatchCode(codeToVerify);
    setResult(verifyLuxuryBatchCode(codeToVerify));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Authenticity and Batch Code Verifier"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[28px] bg-[#F5F4F2] shadow-2xl border border-[#E5E2DC]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E2DC] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#2E6F40]" />
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#141414]">
                {lang === 'id' ? 'Verifikasi Keaslian Batch' : 'Batch Code Authenticity'}
              </h2>
              <p className="text-xs text-[#6E6A66]">
                {lang === 'id'
                  ? 'Jaminan Rantai Dingin 18°C & Shelf-Life Resmi'
                  : '18°C Cold-Chain Vault & Official Atelier Provenance'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsVerifierOpen(false)}
            aria-label="Close batch verifier"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F4F2] text-[#141414]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify(batchCode);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              placeholder="e.g. LP-2026-884A"
              aria-label="Enter product batch code"
              className="flex-1 rounded-full bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#141414] border border-[#E5E2DC] focus:border-[#C59B43] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#141414] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2A2A]"
            >
              {lang === 'id' ? 'Verifikasi' : 'Verify Lot'}
            </button>
          </form>

          {/* Sample Batch Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[#6E6A66]">
              {lang === 'id' ? 'Contoh Kode:' : 'Sample Lots:'}
            </span>
            {sampleCodes.map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => handleVerify(sc)}
                className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#141414] border border-[#E5E2DC] hover:border-[#C59B43]"
              >
                {sc}
              </button>
            ))}
          </div>

          {result && (
            <div
              className={`rounded-[24px] p-5 border ${
                result.isValid
                  ? 'bg-white border-[#2E6F40]/35'
                  : 'bg-[#FEE2E2] border-[#991B1B]/35'
              }`}
            >
              <div className="flex items-center gap-2">
                {result.isValid ? (
                  <CheckCircle2 className="h-5 w-5 text-[#2E6F40]" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-[#991B1B]" />
                )}
                <h3 className="font-serif text-xl font-semibold text-[#141414]">
                  {result.isValid
                    ? `${result.brand} — ${lang === 'id' ? 'Terverifikasi Asli' : 'Authentic Lot'}`
                    : lang === 'id'
                      ? 'Format Kode Tidak Dikenali'
                      : 'Unrecognized Batch Format'}
                </h3>
              </div>

              {result.isValid && (
                <dl className="mt-3.5 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-[#F5F4F2] p-3">
                    <dt className="text-[10px] uppercase tracking-wider text-[#6E6A66]">
                      {lang === 'id' ? 'Asal Atelier' : 'Atelier Origin'}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#141414]">{result.atelierOrigin}</dd>
                  </div>
                  <div className="rounded-2xl bg-[#F5F4F2] p-3">
                    <dt className="text-[10px] uppercase tracking-wider text-[#6E6A66]">
                      {lang === 'id' ? 'Distributor Resmi' : 'Authorized Vault'}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#141414]">
                      {result.authorizedDistributor}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-[#F5F4F2] p-3">
                    <dt className="text-[10px] uppercase tracking-wider text-[#6E6A66]">
                      {lang === 'id' ? 'Tanggal Produksi' : 'Production Date'}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#141414]">
                      {result.productionDate}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-[#EDF5EF] p-3">
                    <dt className="text-[10px] uppercase tracking-wider text-[#2E6F40]">
                      {lang === 'id' ? 'Masa Kedaluwarsa' : 'Freshness Shelf-Life'}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#2E6F40]">{result.expiryDate}</dd>
                  </div>
                </dl>
              )}

              <p className="mt-3 text-xs leading-relaxed text-[#6E6A66]">{result.notes[lang]}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
