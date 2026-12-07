'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';

interface VerifyResponse {
  isValid?: boolean;
  code?: string;
  sampleSkus?: string[];
  message?: string;
  product?: {
    name: string;
    slug: string;
    brandName: string;
    brandCountry: string;
    category: string;
    bpomNumber: string;
    heroIngredient: string;
    sku: string;
    sizeLabel: string;
    stock: number;
    productionDate: string;
    expiryDate: string;
  };
}

export default function VerifyBatchPage() {
  const [inputCode, setInputCode] = useState('');
  const [samples, setSamples] = useState<string[]>([]);
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const runVerification = useCallback(async (codeToVerify: string) => {
    setLoading(true);
    setInputCode(codeToVerify);
    try {
      const res = await fetch(
        `/api/verify?code=${encodeURIComponent(codeToVerify.trim())}`,
        { cache: 'no-store' }
      );
      const data = (await res.json()) as VerifyResponse;
      if (data.sampleSkus) setSamples(data.sampleSkus);
      if (codeToVerify.trim()) setResult(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/verify', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: VerifyResponse) => {
        const list = d.sampleSkus ?? [];
        setSamples(list);
        if (list[0]) {
          runVerification(list[0]);
        }
      })
      .catch(() => {});
  }, [runVerification]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="rounded-[28px] bg-white p-8 sm:p-10 shadow-[0_14px_40px_rgba(26,24,22,0.05)] border border-[#E6E0D6]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ECF4EF]">
            <BrandIcon name="storefront/authentic-shield" size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C5A059]">
              Live Database Provenance Check
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
              Verifikasi Keaslian SKU, BPOM &amp; Batch
            </h1>
          </div>
        </div>

        <p className="mt-3 text-xs sm:text-sm text-[#6E675F]">
          Masukkan kode <strong>SKU Varian</strong>, <strong>Nomor BPOM NA</strong>, atau kode <em>batch</em> produk untuk memverifikasi keasliannya secara langsung ke database aktif L&apos;ÉCLAT.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runVerification(inputCode);
          }}
          className="mt-6 flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="Contoh: LM-001-V1 atau NA26240100101"
            aria-label="Kode SKU atau BPOM"
            className="flex-1 rounded-full bg-[#FAF8F5] px-5 py-3 text-xs font-bold uppercase tracking-widest text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[#1A1816] px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F5] hover:bg-[#2C2824]"
          >
            {loading ? 'Memeriksa...' : 'Verifikasi'}
          </button>
        </form>

        {samples.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-[#6E675F]">SKU Aktif di Database:</span>
            {samples.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => runVerification(s)}
                className="rounded-full bg-[#FAF8F5] px-3 py-1 font-semibold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {result && (
          <div
            className={`mt-7 rounded-[24px] p-6 border ${
              result.isValid
                ? 'bg-[#FAF8F5] border-[#265C3E]/35'
                : 'bg-[#FCECEC] border-[#8E2323]/35'
            }`}
          >
            {result.isValid && result.product ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-6 w-6 text-[#265C3E]" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#265C3E]">
                        Terverifikasi Resmi di Database Atelier
                      </p>
                      <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                        {result.product.brandName} — {result.product.name}
                      </h2>
                    </div>
                  </div>
                  <Link
                    href={`/product/${result.product.slug}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1A1816] px-4 py-2 text-[11px] font-bold text-[#C5A059]"
                  >
                    <span>Lihat Produk 3D</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-white p-3.5 border border-[#E6E0D6]">
                    <dt className="text-[10px] uppercase tracking-wider text-[#6E675F]">
                      Nomor BPOM &amp; SKU
                    </dt>
                    <dd className="mt-1 font-mono font-bold text-[#1A1816]">
                      {result.product.bpomNumber} • {result.product.sku} ({result.product.sizeLabel})
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 border border-[#E6E0D6]">
                    <dt className="text-[10px] uppercase tracking-wider text-[#6E675F]">
                      Negara Asal &amp; Kategori
                    </dt>
                    <dd className="mt-1 font-bold text-[#1A1816]">
                      {result.product.brandCountry} • {result.product.category}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 border border-[#E6E0D6]">
                    <dt className="text-[10px] uppercase tracking-wider text-[#6E675F]">
                      Hero Ingredient
                    </dt>
                    <dd className="mt-1 font-bold text-[#1A1816]">
                      {result.product.heroIngredient}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-[#ECF4EF] p-3.5 border border-[#265C3E]/25">
                    <dt className="text-[10px] uppercase tracking-wider text-[#265C3E]">
                      Shelf-Life &amp; Ketersediaan
                    </dt>
                    <dd className="mt-1 font-bold text-[#265C3E]">
                      {result.product.expiryDate} • Stok: {result.product.stock} unit
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-xs text-[#8E2323]">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p className="font-semibold">{result.message}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
