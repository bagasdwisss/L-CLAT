'use client';

import React from 'react';
import Link from 'next/link';
import { Moon, Plus, ShieldAlert, Sparkles, Sun } from 'lucide-react';
import { PRODUCTS } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';
import { evaluateProductForScan, formatCurrency } from '@/lib/recommendation-engine';
import { VesselThumbnail } from '@/components/three/VesselThumbnail';
import { Product } from '@/types/skincare';

export function RoutineBuilderView() {
  const { lang, latestScan, addToCart } = useStore();

  // Select optimal AM and PM steps tailored to latestScan without active ingredient conflicts
  const findBestForSlot = (
    slot: Product['ritualSlot'],
    period: 'AM' | 'PM',
    excludeGroup?: Product['activeGroups'][number]
  ) => {
    const candidates = PRODUCTS.filter((p) => {
      const timeOk = p.timeOfUse === 'AM_PM' || p.timeOfUse === period;
      const slotOk = p.ritualSlot === slot;
      const groupOk = excludeGroup ? !p.activeGroups.includes(excludeGroup) : true;
      return timeOk && slotOk && groupOk;
    });

    return candidates
      .map((p) => ({ product: p, evalResult: evaluateProductForScan(p, latestScan) }))
      .sort((a, b) => b.evalResult.matchScore - a.evalResult.matchScore)[0];
  };

  const amSteps = [
    findBestForSlot('essence', 'AM'),
    findBestForSlot('elixir', 'AM', 'retinol') ?? findBestForSlot('serum', 'AM'),
    findBestForSlot('cream', 'AM'),
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  const pmSteps = [
    findBestForSlot('essence', 'PM'),
    findBestForSlot('serum', 'PM'),
    // Include Retinol at night only when skin sensitivity is not high!
    ...(latestScan && latestScan.metrics.rednessSensitivity > 62
      ? []
      : [findBestForSlot('elixir', 'PM', 'aha-bha')].filter(
          (x): x is NonNullable<typeof x> => Boolean(x)
        )),
    findBestForSlot('cream', 'PM'),
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  const addFullRitualToCart = (items: { product: Product }[]) => {
    items.forEach(({ product }, idx) => {
      addToCart(product.id, idx === items.length - 1);
    });
  };

  const renderRitualColumn = (
    title: string,
    subtitle: string,
    icon: React.ReactNode,
    steps: NonNullable<ReturnType<typeof findBestForSlot>>[],
    badgeBg: string
  ) => (
    <div className="flex flex-col justify-between rounded-[28px] bg-white p-6 shadow-[0_8px_24px_rgba(20,20,20,0.04)] border border-[#E5E2DC]">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-11 w-11 items-center justify-center rounded-full ${badgeBg}`}>
              {icon}
            </div>
            <div>
              <h3 className="font-serif text-2xl font-medium text-[#141414]">{title}</h3>
              <p className="text-xs text-[#6E6A66]">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => addFullRitualToCart(steps)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141414] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2C2C2C]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{lang === 'id' ? 'Tambah Ritual' : 'Add Ritual'}</span>
          </button>
        </div>

        <ol className="mt-6 space-y-4">
          {steps.map(({ product, evalResult }, idx) => (
            <li
              key={`${title}-${product.id}`}
              className="rounded-2xl bg-[#F5F4F2] p-4 border border-[#E5E2DC]/75"
            >
              <div className="flex items-start gap-3.5">
                <Link href={`/product/${product.slug}`} className="shrink-0">
                  <VesselThumbnail
                    vessel={product.vessel}
                    brandName={product.brandName}
                    compact
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C59B43]">
                      {lang === 'id' ? `Langkah 0${idx + 1}` : `Step 0${idx + 1}`} •{' '}
                      {product.ritualSlot.toUpperCase()}
                    </span>
                    <span className="rounded-full bg-[#EDF5EF] px-2 py-0.5 text-[10px] font-semibold text-[#2E6F40]">
                      {evalResult.matchScore}% Match
                    </span>
                  </div>
                  <Link
                    href={`/product/${product.slug}`}
                    className="mt-0.5 block font-serif text-lg font-semibold text-[#141414] hover:text-[#C59B43]"
                  >
                    {product.brandName} — {product.name}
                  </Link>
                  <p className="mt-1 text-xs text-[#6E6A66]">
                    <strong className="text-[#141414]">
                      {lang === 'id' ? 'Takaran:' : 'Dosage:'}
                    </strong>{' '}
                    {product.dosage[lang]}
                  </p>
                  <p className="mt-1 text-xs text-[#6E6A66]">
                    <strong className="text-[#141414]">
                      {lang === 'id' ? 'Teknik Pijat:' : 'Sculpting Gesture:'}
                    </strong>{' '}
                    {product.massageTechnique.steps[0][lang]}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#141414]">
                      {formatCurrency(product.priceIdr, product.priceUsd, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(product.id)}
                      className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#141414] border border-[#E5E2DC] hover:border-[#141414]"
                    >
                      {lang === 'id' ? '+ Keranjang' : '+ Add'}
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Explanation Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[28px] bg-white p-6 border border-[#E5E2DC]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#C59B43]">
            <Sparkles className="h-3.5 w-3.5" />
            {lang === 'id'
              ? 'Arsitektur Ritual Bebas Konflik Bahan'
              : 'Conflict-Free Personalized AM/PM Ritual'}
          </span>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#141414]">
            {latestScan
              ? latestScan.summaryHeadline[lang]
              : lang === 'id'
                ? 'Urutan Pemakaian & Teknik Pijat Kontur Wajah'
                : 'Curated Layering & Facial Contour Sculpting Sequence'}
          </h2>
          <p className="mt-1 max-w-2xl text-xs sm:text-sm text-[#6E6A66]">
            {lang === 'id'
              ? 'Sistem secara otomatis memisahkan bahan aktif eksfoliasi (AHA di Pagi hari) dan regenerasi intensif (Retinol di Malam hari, atau menonaktifkannya saat kulit terdeteksi sensitif) lengkap dengan panduan pijat kontur rahang.'
              : 'Our engine automatically separates resurfacing AHAs (Morning) from pure Retinoids (Evening, or buffers them entirely when barrier redness is elevated) paired with bespoke jawline sculpting gestures.'}
          </p>
        </div>

        <Link
          href="/scanner"
          className="shrink-0 self-start sm:self-center rounded-full bg-[#F5F4F2] border border-[#E5E2DC] px-4 py-2.5 text-xs font-semibold text-[#141414] hover:border-[#C59B43]"
        >
          {lang === 'id' ? 'Kalibrasi Ulang Scan' : 'Recalibrate Face Scan'}
        </Link>
      </div>

      {latestScan && latestScan.metrics.rednessSensitivity > 62 && (
        <div className="flex items-center gap-3 rounded-2xl bg-[#FEF3C7] px-4 py-3 text-xs text-[#B45309] border border-[#F59E0B]/30">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            {lang === 'id'
              ? `Mode Proteksi Sensitivitas Aktif (${latestScan.metrics.rednessSensitivity}% kemerahan): Pure Retinol otomatis dikecualikan dari ritual malam Anda demi memprioritaskan pemulihan skin barrier.`
              : `Sensitivity Protection Active (${latestScan.metrics.rednessSensitivity}% redness): Pure Retinol has been automatically excluded from your evening ritual to prioritize barrier recovery.`}
          </span>
        </div>
      )}

      {/* AM & PM Dual Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderRitualColumn(
          lang === 'id' ? 'Ritual Pagi (AM)' : 'Morning Ritual (AM)',
          lang === 'id'
            ? 'Perlindungan antioksidan, hidrasi cahaya & persiapan kontur (Akhiri dengan SPF 50)'
            : 'Antioxidant defense, luminous hydration & contour prep (Finish with SPF 50)',
          <Sun className="h-5 w-5 text-[#B45309]" />,
          amSteps,
          'bg-[#FEF3C7]'
        )}

        {renderRitualColumn(
          lang === 'id' ? 'Ritual Malam (PM)' : 'Nocturnal Ritual (PM)',
          lang === 'id'
            ? 'Pemulihan seluler mendalam, pengencangan garis rahang & penguncian lipid'
            : 'Deep cellular regeneration, mandibular sculpting & overnight lipid seal',
          <Moon className="h-5 w-5 text-[#141414]" />,
          pmSteps,
          'bg-[#ECE9E2]'
        )}
      </div>
    </div>
  );
}
