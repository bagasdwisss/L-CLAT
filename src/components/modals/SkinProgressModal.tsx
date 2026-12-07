'use client';

import React from 'react';
import { ArrowUpRight, History, Trash2, TrendingUp, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function SkinProgressModal() {
  const {
    lang,
    isTrackerOpen,
    setIsTrackerOpen,
    savedScans,
    latestScan,
    saveScanToTracker,
    deleteSavedScan,
    setLatestScan,
  } = useStore();

  if (!isTrackerOpen) return null;

  const newest = latestScan ?? savedScans[0];
  const oldest = savedScans[savedScans.length - 1];

  const deltaElasticity =
    newest && oldest ? newest.metrics.cheekElasticity - oldest.metrics.cheekElasticity : 0;
  const deltaHydration =
    newest && oldest ? newest.metrics.hydration - oldest.metrics.hydration : 0;
  const deltaJawline =
    newest && oldest ? newest.metrics.jawlineSymmetry - oldest.metrics.jawlineSymmetry : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Skin Progress Tracker Timeline"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] bg-[#F5F4F2] shadow-2xl border border-[#E5E2DC]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E2DC] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-[#C59B43]" />
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#141414]">
                Skin Progress Tracker
              </h2>
              <p className="text-xs text-[#6E6A66]">
                {lang === 'id'
                  ? 'Perbandingan Linimasa 30-Hari (Tersimpan Lokal di Perangkat Anda)'
                  : '30-Day Biometric Contour Timeline (Stored Locally on Your Device)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsTrackerOpen(false)}
            aria-label="Close progress tracker"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F4F2] text-[#141414]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* 30-Day Delta Comparison Summary */}
          {newest && oldest && savedScans.length >= 1 && (
            <div className="rounded-[24px] bg-white p-5 border border-[#E5E2DC]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#2E6F40]">
                  <TrendingUp className="h-4 w-4" />
                  {lang === 'id'
                    ? 'Progres Dibandingkan Baseline Awal'
                    : 'Delta vs. Initial Baseline'}
                </span>
                {latestScan && !savedScans.some((s) => s.id === latestScan.id) && (
                  <button
                    type="button"
                    onClick={() => saveScanToTracker(latestScan)}
                    className="rounded-full bg-[#141414] px-3.5 py-1.5 text-[11px] font-semibold text-white"
                  >
                    {lang === 'id' ? '+ Simpan Scan Saat Ini' : '+ Save Current Scan'}
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                {[
                  {
                    label: lang === 'id' ? 'Kontur Rahang' : 'Jawline Contour',
                    val: `${newest.metrics.jawlineSymmetry}%`,
                    delta: deltaJawline,
                  },
                  {
                    label: lang === 'id' ? 'Elastisitas Pipi' : 'Cheek Elasticity',
                    val: `${newest.metrics.cheekElasticity}%`,
                    delta: deltaElasticity,
                  },
                  {
                    label: lang === 'id' ? 'Hidrasi Kulit' : 'Skin Hydration',
                    val: `${newest.metrics.hydration}%`,
                    delta: deltaHydration,
                  },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl bg-[#F5F4F2] p-3">
                    <p className="text-[11px] text-[#6E6A66]">{stat.label}</p>
                    <p className="mt-1 text-lg font-bold text-[#141414]">{stat.val}</p>
                    <p
                      className={`text-[11px] font-semibold ${
                        stat.delta >= 0 ? 'text-[#2E6F40]' : 'text-[#B45309]'
                      }`}
                    >
                      {stat.delta >= 0 ? `+${stat.delta}%` : `${stat.delta}%`}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Saved Timeline Cards */}
          <div className="space-y-3">
            {savedScans.map((scan) => (
              <div
                key={scan.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[24px] bg-white p-4 border border-[#E5E2DC]"
              >
                <div>
                  <p className="text-[11px] font-semibold text-[#C59B43]">
                    {new Date(scan.timestamp).toLocaleDateString(
                      lang === 'id' ? 'id-ID' : 'en-US',
                      { day: 'numeric', month: 'short', year: 'numeric' }
                    )}{' '}
                    • {scan.landmarkCount} pts
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#141414]">
                    {scan.summaryHeadline[lang]}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E6A66]">
                    {lang === 'id' ? 'Rahang' : 'Jawline'} {scan.metrics.jawlineSymmetry}% •{' '}
                    {lang === 'id' ? 'Elastisitas' : 'Elasticity'} {scan.metrics.cheekElasticity}% •{' '}
                    {lang === 'id' ? 'Hidrasi' : 'Hydration'} {scan.metrics.hydration}%
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => {
                      setLatestScan(scan);
                      setIsTrackerOpen(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F5F4F2] px-3 py-1.5 text-xs font-semibold text-[#141414] hover:bg-[#E5E2DC]"
                  >
                    <span>{lang === 'id' ? 'Gunakan Profil' : 'Apply Profile'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedScan(scan.id)}
                    aria-label="Delete saved scan"
                    className="p-2 text-[#6E6A66] hover:text-[#991B1B]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
